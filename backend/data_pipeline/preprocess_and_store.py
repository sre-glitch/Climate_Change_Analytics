"""Clean CSV, write Parquet, load sample into PostgreSQL."""
from __future__ import annotations

import argparse
from pathlib import Path

import pandas as pd
from sqlalchemy import text

import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from config import get_settings
from database import WeatherDaily, get_engine, Base


def clean(df: pd.DataFrame) -> pd.DataFrame:
    df = df.copy()
    df["obs_date"] = pd.to_datetime(df["obs_date"]).dt.date
    for c in ["temp_c_avg", "temp_c_max", "temp_c_min", "humidity_pct", "rainfall_mm"]:
        df[c] = pd.to_numeric(df[c], errors="coerce")
    df = df.dropna(subset=["temp_c_avg", "station_id", "region", "obs_date"])
    df["humidity_pct"] = df["humidity_pct"].clip(0, 100)
    df["rainfall_mm"] = df["rainfall_mm"].clip(lower=0)
    return df


def write_parquet(df: pd.DataFrame, path: Path):
    path.parent.mkdir(parents=True, exist_ok=True)
    df.to_parquet(path, index=False, engine="pyarrow")


def load_postgres(df: pd.DataFrame, sample_rows: int | None = 500_000):
    engine = get_engine()
    Base.metadata.create_all(engine)
    work = df if sample_rows is None else df.sample(min(len(df), sample_rows), random_state=7)
    records = work.to_dict(orient="records")
    with engine.begin() as conn:
        conn.execute(text("TRUNCATE TABLE weather_daily RESTART IDENTITY CASCADE"))
    from sqlalchemy.orm import Session

    with Session(engine) as session:
        for i in range(0, len(records), 8000):
            batch = records[i : i + 8000]
            session.bulk_insert_mappings(WeatherDaily, batch)
            session.commit()
    print(f"Inserted {len(records):,} rows into PostgreSQL.")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--csv", type=Path, default=Path("data/raw/weather_history.csv"))
    ap.add_argument("--parquet", type=Path, default=None)
    ap.add_argument("--pg-sample", type=int, default=400_000)
    args = ap.parse_args()
    settings = get_settings()
    pq = args.parquet or settings.parquet_path
    df = pd.read_csv(args.csv)
    df = clean(df)
    write_parquet(df, pq)
    print(f"Parquet: {pq} ({len(df):,} rows)")

    if args.pg_sample and args.pg_sample > 0:
        try:
            load_postgres(df, args.pg_sample)
        except Exception as e:
            print(f"PostgreSQL load skipped or failed: {e}")
    else:
        print("PostgreSQL load skipped (--pg-sample 0).")


if __name__ == "__main__":
    main()
