# Real-Time KPI Monitor

A live, browser-based Sales KPI Monitor streaming real trade data from the Binance WebSocket API — no mock data, no random numbers. Every metric on screen reflects actual market activity updated every 3 seconds.

![Dashboard Preview](https://img.shields.io/badge/status-live-brightgreen) ![Python](https://img.shields.io/badge/python-3.12-blue) ![React](https://img.shields.io/badge/react-18-61dafb) ![FastAPI](https://img.shields.io/badge/fastapi-0.111-009688)

---

## Features

- **Live Data Stream** — Binance WebSocket aggTrade streams for 10 major crypto pairs, aggregated every 3 seconds. Zero random data.
- **5 KPI Cards** — Revenue, Orders, AOV, Conversion Rate, Refunds — each with delta % vs previous tick and flash animation on update
- **Revenue Area Chart** — Scrolling 30-tick time series with gradient fill
- **Orders / Conversion Rate Dual-Axis Chart** — Volume bars + buy-side efficiency line on a shared canvas
- **Sell Pressure Bar Chart** — Refund proxy (large sell events ≥ $10K) with a configurable danger threshold line
- **Regional Breakdown** — Horizontal progress bars + scorecard table across 5 regions (Americas, Europe, APAC, Asia, MEA)
- **Product Leaderboard** — 10 pairs ranked by revenue with trade counts and trend arrows, updating every tick
- **Anomaly Alert Engine** — 4 configurable rules fire colour-coded dismissible banners (DANGER / WARNING / SUCCESS / INFO)
- **Pause / Resume** — Freeze the display for analysis without dropping the stream; resume picks up from the latest data point
- **Rolling Session Totals** — Cumulative revenue and order count across the full session
- **Runtime-Configurable Thresholds** — Adjust all 4 alert rules live via input fields on the dashboard

---

## Data Source

All data comes from the **Binance public WebSocket API** — no API key required.

| KPI | Source |
|-----|--------|
| Revenue | Total USD notional traded per 3 s window |
| Orders | Count of buyer-initiated (active buy) trades |
| AOV | Revenue ÷ Orders |
| Conversion Rate | Buy trades ÷ Total trades × 100 |
| Refunds | Count of active sell trades ≥ $10,000 USD |

**Pairs tracked:** BTC/USDT · ETH/USDT · BNB/USDT · SOL/USDT · ADA/USDT · XRP/USDT · AVAX/USDT · DOT/USDT · DOGE/USDT · MATIC/USDT

**Region mapping:**

| Region | Pairs |
|--------|-------|
| Americas | BTC/USDT, XRP/USDT |
| Europe | ETH/USDT, DOT/USDT |
| Asia | BNB/USDT, MATIC/USDT |
| APAC | SOL/USDT, AVAX/USDT |
| MEA | ADA/USDT, DOGE/USDT |

---

## Alert Rules

| Severity | Condition | Default Threshold |
|----------|-----------|-------------------|
| 🚨 DANGER | Refunds > threshold per tick | 15 events |
| ⚠️ WARNING | Revenue < threshold per tick | $500,000 |
| ✅ SUCCESS | Conversion Rate > threshold | 58% |
| ℹ️ INFO | Orders > threshold per tick | 1,000 trades |

All thresholds are adjustable at runtime — click **Configure Alert Thresholds** at the bottom of the dashboard.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite |
| Charts | Recharts |
| Styling | Tailwind CSS |
| Backend | Python FastAPI |
| Streaming | Server-Sent Events (SSE) |
| Data | Binance WebSocket API |

---

## Project Structure

```
kpi-monitor/
├── backend/
│   ├── main.py              # FastAPI app — SSE /stream endpoint
│   ├── binance_stream.py    # Binance WebSocket client + KPI aggregation
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── App.jsx          # Main app — alert engine + layout
│   │   ├── hooks/
│   │   │   └── useSSE.js    # SSE hook with pause/resume
│   │   └── components/
│   │       ├── Header.jsx
│   │       ├── KPICard.jsx
│   │       ├── AlertBanner.jsx
│   │       ├── RevenueChart.jsx
│   │       ├── DualAxisChart.jsx
│   │       ├── RefundChart.jsx
│   │       ├── RegionalBreakdown.jsx
│   │       └── ProductLeaderboard.jsx
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
├── start.bat                # One-click launcher (Windows)
└── README.md
```

---

## Getting Started

### Prerequisites

- Python 3.10+
- Node.js 18+

### 1. Clone the repo

```bash
git clone https://github.com/taishamath-eng/Real-Time-KPI-monitor.git
cd Real-Time-KPI-monitor
```

### 2. Start the backend

```bash
cd backend
pip install -r requirements.txt
python -m uvicorn main:app --host 0.0.0.0 --port 8000
```

### 3. Start the frontend

```bash
cd frontend
npm install
npm run dev
```

### 4. Open the dashboard

Visit **http://localhost:5173** — the dashboard connects automatically and begins streaming live data within a few seconds.

> **Windows shortcut:** Double-click `start.bat` to launch both servers in separate terminal windows.

---

## Architecture

```
Binance WebSocket
  └── 10 aggTrade streams (BTC, ETH, BNB, SOL, ADA, XRP, AVAX, DOT, DOGE, MATIC)
        │
        ▼
  FastAPI Backend  (port 8000)
  ├── Buffers trades in 3-second windows
  ├── Aggregates → Revenue, Orders, AOV, Conv. Rate, Refunds
  ├── Computes regional splits + product leaderboard
  └── Emits SSE event → /stream
        │
        ▼
  React Frontend  (port 5173)
  ├── useSSE hook — EventSource with pause/resume
  ├── Alert engine — evaluates 4 rules each tick
  └── Recharts — AreaChart, ComposedChart, BarChart
```

---

## Skills Demonstrated

- **Real-Time Data Pipelines** — WebSocket ingestion → aggregation → SSE delivery
- **Backend API Design** — FastAPI async architecture with streaming responses
- **Data Visualisation** — Multi-chart dashboard with Recharts
- **KPI Definition** — Chosen metrics that together tell a complete picture of market health
- **Anomaly Detection** — Rule-based threshold engine with configurable parameters
- **Frontend State Management** — React hooks, SSE lifecycle, pause/resume without data loss
- **Deployment Awareness** — Separate frontend/backend services, CORS, proxying

---

## Possible Extensions

- **SQL Integration** — Replace the in-memory buffer with PostgreSQL for persistent history
- **AI Insight Summaries** — Send each tick snapshot to Claude API for a one-sentence natural-language insight
- **Historical Playback** — Scrub back through stored ticks using localStorage or a database
- **Dark / Light Mode Toggle** — CSS variable swap for accessibility
- **Export to CSV** — One-click download of the current KPI table
- **ML Anomaly Detection** — Replace threshold rules with a rolling z-score or isolation forest model
- **Real Sales Data** — Swap Binance for a Stripe sandbox or Shopify webhook feed

---

## live website enable 
https://dashboard.render.com/project/prj-daml52h42hec739hpc50
enable via real time website

## License

MIT
