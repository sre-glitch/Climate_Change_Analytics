"""
Generate realistic synthetic historical weather CSV for portfolio demos.
For real data, see README: NOAA GHCN-Daily, ERA5, or Met Office HadUK-Grid.
"""
from __future__ import annotations

import argparse
from pathlib import Path

import numpy as np
import pandas as pd


REGIONS = {
    "North America": {"lat": (25, 50), "lon": (-125, -65), "base_temp": 12, "warming_per_year": 0.028},
    "Europe": {"lat": (35, 60), "lon": (-10, 30), "base_temp": 10, "warming_per_year": 0.031},
    "Asia": {"lat": (10, 45), "lon": (70, 140), "base_temp": 16, "warming_per_year": 0.024},
    "South America": {"lat": (-35, 10), "lon": (-80, -35), "base_temp": 22, "warming_per_year": 0.019},
    "Africa": {"lat": (-20, 15), "lon": (10, 40), "base_temp": 24, "warming_per_year": 0.022},
    "Oceania": {"lat": (-35, -15), "lon": (110, 155), "base_temp": 18, "warming_per_year": 0.027},
}


def _seasonal_offset(doy: np.ndarray) -> np.ndarray:
    return 8 * np.sin(2 * np.pi * (doy - 80) / 365.25)


def generate(
    start_year: int = 1980,
    end_year: int = 2023,
    stations_per_region: int = 4,
    seed: int = 42,
) -> pd.DataFrame:
    rng = np.random.default_rng(seed)
    rows: list[dict] = []
    for region, meta in REGIONS.items():
        for s in range(stations_per_region):
            sid = f"{region[:3].upper()}-{s+1:02d}"
            lat = rng.uniform(*meta["lat"])
            lon = rng.uniform(*meta["lon"])
            for year in range(start_year, end_year + 1):
                # leap year simple handling
                days = 366 if (year % 4 == 0 and year % 100 != 0) or (year % 400 == 0) else 365
                for doy in range(1, days + 1):
                    month = int((doy / days) * 12) + 1
                    month = min(month, 12)
                    trend = meta["warming_per_year"] * (year - start_year)
                    base = meta["base_temp"] + trend + _seasonal_offset(np.array([doy]))[0]
                    noise = rng.normal(0, 2.2)
                    t_avg = float(base + noise)
                    t_max = t_avg + abs(rng.normal(4, 1.2))
                    t_min = t_avg - abs(rng.normal(4, 1.2))
                    hum = float(np.clip(40 + 30 * np.sin(2 * np.pi * doy / 365) + rng.normal(0, 8), 5, 99))
                    rain_base = 2.5 if month in (6, 7, 8) else 1.2
                    if region in ("Asia", "Africa", "South America"):
                        rain_base *= 1.4
                    rainfall = float(max(0, rng.exponential(rain_base)))
                    rows.append(
                        {
                            "station_id": sid,
                            "region": region,
                            "obs_date": pd.Timestamp(year=year, month=1, day=1) + pd.Timedelta(days=doy - 1),
                            "year": year,
                            "month": month,
                            "day_of_year": doy,
                            "temp_c_avg": round(t_avg, 3),
                            "temp_c_max": round(t_max, 3),
                            "temp_c_min": round(t_min, 3),
                            "humidity_pct": round(hum, 2),
                            "rainfall_mm": round(rainfall, 3),
                            "latitude": round(lat, 4),
                            "longitude": round(lon, 4),
                        }
                    )
    return pd.DataFrame(rows)


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--out", type=Path, default=Path("data/raw/weather_history.csv"))
    p.add_argument("--start", type=int, default=1980)
    p.add_argument("--end", type=int, default=2023)
    args = p.parse_args()
    args.out.parent.mkdir(parents=True, exist_ok=True)
    df = generate(args.start, args.end)
    df.to_csv(args.out, index=False)
    print(f"Wrote {len(df):,} rows to {args.out}")


if __name__ == "__main__":
    main()
