"""In-memory ring buffer fed by Kafka consumer for SSE/WebSocket clients."""
from __future__ import annotations

import json
import threading
from collections import deque
from typing import Any

from kafka import KafkaConsumer

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from config import get_settings

MAX_LEN = 200


class LiveBuffer:
    def __init__(self, maxlen: int = MAX_LEN):
        self._dq: deque[dict[str, Any]] = deque(maxlen=maxlen)
        self._lock = threading.Lock()

    def push(self, item: dict[str, Any]):
        with self._lock:
            self._dq.append(item)

    def snapshot(self) -> list[dict[str, Any]]:
        with self._lock:
            return list(self._dq)


live_buffer = LiveBuffer()


def _consumer_loop():
    s = get_settings()
    try:
        consumer = KafkaConsumer(
            s.kafka_topic,
            bootstrap_servers=s.kafka_bootstrap_servers.split(","),
            auto_offset_reset="latest",
            enable_auto_commit=True,
            group_id="climate-dashboard",
            value_deserializer=lambda b: json.loads(b.decode("utf-8")),
        )
    except Exception as e:
        print(f"[live_buffer] Kafka consumer not started: {e}")
        return

    for msg in consumer:
        try:
            live_buffer.push(msg.value)
        except Exception:
            pass


def start_background_consumer():
    t = threading.Thread(target=_consumer_loop, name="kafka-live-consumer", daemon=True)
    t.start()
    return t
