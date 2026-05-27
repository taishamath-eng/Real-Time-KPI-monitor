"""
FastAPI backend — Server-Sent Events (SSE) endpoint for the KPI Monitor.

Endpoints
---------
GET /stream  – SSE stream; sends a JSON payload every time a new tick is ready
GET /health  – liveness check
"""

import asyncio
import json
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse

from binance_stream import BinanceKPIStream

kpi_stream = BinanceKPIStream()


@asynccontextmanager
async def lifespan(app: FastAPI):
    task = asyncio.create_task(kpi_stream.run())
    yield
    task.cancel()
    try:
        await task
    except asyncio.CancelledError:
        pass


app = FastAPI(title="Real-Time KPI Monitor API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:3000",
        "https://taishamath-eng.github.io",
    ],
    allow_methods=["GET"],
    allow_headers=["*"],
)


@app.get("/health")
async def health():
    state = kpi_stream.get_state()
    return {
        "status": "ok",
        "connected": kpi_stream.connected,
        "tick": state["tick"] if state else 0,
    }


@app.get("/stream")
async def sse_stream():
    """Server-Sent Events endpoint — polls state at 200 ms and emits when tick advances."""

    async def event_generator():
        last_tick = -1
        while True:
            state = kpi_stream.get_state()
            if state is not None and state["tick"] != last_tick:
                last_tick = state["tick"]
                yield f"data: {json.dumps(state)}\n\n"
            await asyncio.sleep(0.2)

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",
            "Connection": "keep-alive",
        },
    )
