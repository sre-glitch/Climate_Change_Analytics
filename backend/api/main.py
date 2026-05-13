from __future__ import annotations

import asyncio
import json
from datetime import datetime, timezone

from fastapi import FastAPI, Query, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse

from config import get_settings

from .services import (
    anomalies,
    correlation_analysis,
    heatmap_grid,
    heatwave_summary,
    map_points,
    ml_temperature_forecast,
    rainfall_analysis,
    temperature_trends,
)
from .pdf_report import build_pdf

settings = get_settings()
app = FastAPI(title="Climate Change Data Analytics API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def _startup():
    try:
        from kafka_stream.live_buffer import start_background_consumer

        start_background_consumer()
    except Exception as e:
        print(f"Kafka consumer startup: {e}")


@app.get("/health")
def health():
    return {"status": "ok", "ts": datetime.now(timezone.utc).isoformat()}


@app.get("/temperature-trends")
def api_temperature_trends(
    region: str | None = Query(None, description="Region name or 'all'"),
    year_from: int | None = Query(None),
    year_to: int | None = Query(None),
):
    return temperature_trends(region, year_from, year_to)


@app.get("/rainfall-analysis")
def api_rainfall(
    region: str | None = Query(None),
    year_from: int | None = Query(None),
    year_to: int | None = Query(None),
):
    return rainfall_analysis(region, year_from, year_to)


@app.get("/anomalies")
def api_anomalies(region: str | None = Query(None)):
    return anomalies(region)


@app.get("/heatwaves")
def api_heatwaves(region: str | None = Query(None), threshold_c: float = Query(32.0)):
    return heatwave_summary(region, threshold_c)


@app.get("/correlation")
def api_corr(region: str | None = Query(None)):
    return correlation_analysis(region)


@app.get("/heatmap")
def api_heatmap(year: int = Query(2010), region: str | None = Query(None)):
    return heatmap_grid(year, region)


@app.get("/map-points")
def api_map_points(year: int | None = Query(None), region: str | None = Query(None)):
    return map_points(year, region)


@app.get("/forecast")
def api_forecast(years_ahead: int = Query(15, ge=1, le=50)):
    return ml_temperature_forecast(years_ahead)


@app.get("/regions")
def api_regions():
    return {
        "regions": [
            "all",
            "North America",
            "Europe",
            "Asia",
            "South America",
            "Africa",
            "Oceania",
        ]
    }


@app.get("/reports/pdf")
def api_pdf(region: str | None = Query(None)):
    data = build_pdf(region)
    return Response(
        content=data,
        media_type="application/pdf",
        headers={"Content-Disposition": 'attachment; filename="climate_report.pdf"'},
    )


@app.get("/live-data-stream")
async def live_data_stream():
    """Server-Sent Events: Kafka-backed live readings + synthetic fallback."""

    async def gen():
        from kafka_stream.live_buffer import live_buffer
        import random

        last_sent = 0
        while True:
            buf = live_buffer.snapshot()
            if last_sent > len(buf):
                last_sent = 0
            chunk = buf[last_sent:]
            last_sent = len(buf)
            for item in chunk:
                yield f"data: {json.dumps(item)}\n\n"
            if not chunk:
                # graceful demo pulse when Kafka idle
                pulse = {
                    "ts": datetime.now(timezone.utc).isoformat(),
                    "region": random.choice(
                        ["North America", "Europe", "Asia", "South America", "Africa", "Oceania"]
                    ),
                    "station_id": "DEMO-LIVE",
                    "temp_c": round(random.gauss(17, 6), 2),
                    "humidity_pct": round(random.uniform(35, 90), 1),
                    "rainfall_mm": 0.0,
                    "wind_proxy": round(random.uniform(2, 20), 2),
                    "synthetic": True,
                }
                yield f"data: {json.dumps(pulse)}\n\n"
            await asyncio.sleep(1.0)

    return StreamingResponse(gen(), media_type="text/event-stream")


def create_app():
    return app
