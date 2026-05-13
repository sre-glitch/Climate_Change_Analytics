"""Simulated real-time weather events to Kafka."""
from __future__ import annotations

import json
import random
import time
from datetime import datetime, timezone

from kafka import KafkaProducer

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from config import get_settings

REGIONS = [
    "North America",
    "Europe",
    "Asia",
    "South America",
    "Africa",
    "Oceania",
]


def make_producer() -> KafkaProducer:
    s = get_settings()
    return KafkaProducer(
        bootstrap_servers=s.kafka_bootstrap_servers.split(","),
        value_serializer=lambda v: json.dumps(v).encode("utf-8"),
        key_serializer=lambda k: k.encode("utf-8") if k else None,
    )


def random_event() -> dict:
    r = random.choice(REGIONS)
    return {
        "ts": datetime.now(timezone.utc).isoformat(),
        "region": r,
        "station_id": f"{r[:3].upper()}-{random.randint(1, 9)}",
        "temp_c": round(random.gauss(18, 8), 2),
        "humidity_pct": round(random.uniform(30, 95), 1),
        "rainfall_mm": round(max(0, random.gauss(1.5, 2)), 3),
        "wind_proxy": round(random.uniform(0, 25), 2),
    }


def run_forever(interval_sec: float = 1.2):
    s = get_settings()
    prod = make_producer()
    topic = s.kafka_topic
    print(f"Streaming to {topic} @ {s.kafka_bootstrap_servers}")
    while True:
        ev = random_event()
        prod.send(topic, key=ev["region"], value=ev)
        prod.flush()
        time.sleep(interval_sec)


if __name__ == "__main__":
    run_forever()
