from pathlib import Path
from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    database_url: str = "postgresql+psycopg2://climate:climate_secret@localhost:5432/climate_analytics"
    kafka_bootstrap_servers: str = "localhost:9092"
    kafka_topic: str = "weather_stream"
    data_dir: Path = Path("./data")
    parquet_path: Path = Path("./data/processed/weather_history.parquet")
    spark_master: str = "local[*]"
    cors_origins: list[str] = ["http://localhost:5173", "http://127.0.0.1:5173"]

    @property
    def raw_parquet(self) -> Path:
        return self.parquet_path


@lru_cache
def get_settings() -> Settings:
    return Settings()
