"""
Real-time KPI aggregation from Binance WebSocket aggTrade streams.

Data source  : Binance public WebSocket API (no API key required)
Update cadence: every 3 seconds (configurable via WINDOW_SECONDS)

KPI mapping
-----------
Revenue         → total USD notional traded per window
Orders          → count of buyer-initiated (active buy) trades
AOV             → Revenue / Orders
Conversion Rate → Orders / total trades × 100  (buy-side ratio)
Refunds         → count of large sell events ($LARGE_SELL_THRESHOLD+ each)
                  proxy for institutional sell pressure
"""

import asyncio
import json
import time
from collections import deque, defaultdict
from typing import Optional

import websockets

# ── Pairs & region mapping ───────────────────────────────────────────────────
PAIRS: list[tuple[str, str, str]] = [
    ("btcusdt",   "BTC/USDT",   "Americas"),
    ("ethusdt",   "ETH/USDT",   "Europe"),
    ("bnbusdt",   "BNB/USDT",   "Asia"),
    ("solusdt",   "SOL/USDT",   "APAC"),
    ("adausdt",   "ADA/USDT",   "MEA"),
    ("xrpusdt",   "XRP/USDT",   "Americas"),
    ("avaxusdt",  "AVAX/USDT",  "APAC"),
    ("dotusdt",   "DOT/USDT",   "Europe"),
    ("dogeusdt",  "DOGE/USDT",  "MEA"),
    ("maticusdt", "MATIC/USDT", "Asia"),
]

SYMBOL_TO_NAME   = {p[0]: p[1] for p in PAIRS}
SYMBOL_TO_REGION = {p[0]: p[2] for p in PAIRS}

WINDOW_SECONDS       = 3        # aggregation window
HISTORY_SIZE         = 30       # rolling history ticks kept for charts
LARGE_SELL_THRESHOLD = 10_000   # USD – sells above this count as "refunds"

BINANCE_WS = "wss://stream.binance.com:9443/stream?streams={}"


class BinanceKPIStream:
    def __init__(self) -> None:
        self._buffer: list[dict]        = []
        self._history: deque[dict]      = deque(maxlen=HISTORY_SIZE)
        self._state: Optional[dict]     = None
        self._tick                      = 0
        self._rolling_revenue           = 0.0
        self._rolling_orders            = 0
        self.connected                  = False

    # ── Public API ────────────────────────────────────────────────────────────

    def get_state(self) -> Optional[dict]:
        return self._state

    # ── Aggregation ───────────────────────────────────────────────────────────

    async def _process_window(self) -> None:
        trades, self._buffer = self._buffer, []

        if not trades:
            return

        sym_stats: dict[str, dict] = defaultdict(
            lambda: dict(revenue=0.0, buys=0, sells=0, refunds=0, total=0)
        )

        for t in trades:
            sym   = t["s"].lower()
            price = float(t["p"])
            qty   = float(t["q"])
            usd   = price * qty
            # m=True  → buyer is market maker → seller is aggressor → active sell
            # m=False → seller is market maker → buyer is aggressor → active buy
            is_active_sell = bool(t["m"])

            s = sym_stats[sym]
            s["revenue"] += usd
            s["total"]   += 1
            if is_active_sell:
                s["sells"] += 1
                if usd >= LARGE_SELL_THRESHOLD:
                    s["refunds"] += 1
            else:
                s["buys"] += 1

        total_revenue = sum(s["revenue"]  for s in sym_stats.values())
        total_buys    = sum(s["buys"]     for s in sym_stats.values())
        total_trades  = sum(s["total"]    for s in sym_stats.values())
        total_refunds = sum(s["refunds"]  for s in sym_stats.values())

        aov       = total_revenue / total_buys  if total_buys  > 0 else 0.0
        conv_rate = total_buys    / total_trades * 100 if total_trades > 0 else 0.0

        self._tick            += 1
        self._rolling_revenue += total_revenue
        self._rolling_orders  += total_buys

        prev_kpis = self._history[-1]["kpis"] if self._history else {}

        def pct_delta(curr: float, key: str) -> float:
            prev = prev_kpis.get(key, 0.0)
            if prev and prev != 0:
                return round((curr - prev) / abs(prev) * 100, 1)
            return 0.0

        kpis = dict(
            revenue         = round(total_revenue, 2),
            orders          = total_buys,
            aov             = round(aov, 2),
            conversion_rate = round(conv_rate, 1),
            refunds         = total_refunds,
        )

        deltas = {k: pct_delta(kpis[k], k) for k in kpis}

        # Regional revenue split
        region_rev: dict[str, float] = defaultdict(float)
        for sym, s in sym_stats.items():
            region_rev[SYMBOL_TO_REGION.get(sym, "Other")] += s["revenue"]
        total_reg = sum(region_rev.values()) or 1.0

        regions = sorted(
            [
                dict(
                    name    = r,
                    revenue = round(v, 2),
                    share   = round(v / total_reg * 100, 1),
                )
                for r, v in region_rev.items()
            ],
            key=lambda x: x["revenue"],
            reverse=True,
        )

        # Product leaderboard
        products = sorted(
            [
                dict(
                    name    = SYMBOL_TO_NAME.get(sym, sym.upper()),
                    revenue = round(s["revenue"], 2),
                    units   = s["total"],
                    trend   = "up" if s["buys"] >= s["sells"] else "down",
                )
                for sym, s in sym_stats.items()
            ],
            key=lambda x: x["revenue"],
            reverse=True,
        )

        history_point = dict(
            time            = time.strftime("%H:%M:%S"),
            revenue         = round(total_revenue, 2),
            orders          = total_buys,
            conversion_rate = round(conv_rate, 1),
            refunds         = total_refunds,
            kpis            = kpis,
        )
        self._history.append(history_point)

        self._state = dict(
            tick      = self._tick,
            timestamp = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
            kpis      = kpis,
            deltas    = deltas,
            rolling   = dict(
                total_revenue = round(self._rolling_revenue, 2),
                total_orders  = self._rolling_orders,
            ),
            regions  = regions,
            products = products,
            history  = list(self._history),
        )

    # ── WebSocket listener ────────────────────────────────────────────────────

    async def _listen(self, uri: str) -> None:
        while True:
            try:
                print(f"[stream] Connecting to Binance…")
                async with websockets.connect(
                    uri,
                    ping_interval=20,
                    ping_timeout=20,
                    close_timeout=10,
                    max_size=10 * 1024 * 1024,
                ) as ws:
                    self.connected = True
                    print("[stream] Connected — live trade data flowing.")
                    async for raw in ws:
                        msg   = json.loads(raw)
                        trade = msg.get("data", msg)
                        self._buffer.append(trade)
            except Exception as exc:
                self.connected = False
                print(f"[stream] Error: {exc}. Retrying in 5 s…")
                await asyncio.sleep(5)

    # ── Entry point ───────────────────────────────────────────────────────────

    async def run(self) -> None:
        syms    = [p[0] for p in PAIRS]
        streams = "/".join(f"{s}@aggTrade" for s in syms)
        uri     = BINANCE_WS.format(streams)

        listen_task = asyncio.create_task(self._listen(uri))
        try:
            while True:
                await asyncio.sleep(WINDOW_SECONDS)
                await self._process_window()
        finally:
            listen_task.cancel()
            try:
                await listen_task
            except asyncio.CancelledError:
                pass
