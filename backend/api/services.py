"""Analytics facade: PySpark with Pandas fallback (no Java / small data)."""
from __future__ import annotations

from pathlib import Path
from typing import Any

import numpy as np
import pandas as pd

import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from config import get_settings


def _load_df() -> pd.DataFrame:
    p = get_settings().parquet_path
    if not Path(p).exists():
        raise FileNotFoundError(str(p))
    return pd.read_parquet(p)


def temperature_trends(region: str | None, year_from: int | None, year_to: int | None) -> dict[str, Any]:
    try:
        from spark_jobs.analytics import SparkAnalyticsService

        return SparkAnalyticsService().temperature_trends(region, year_from, year_to)
    except Exception:
        df = _load_df()
        if region and region != "all":
            df = df[df["region"] == region]
        if year_from:
            df = df[df["year"] >= year_from]
        if year_to:
            df = df[df["year"] <= year_to]
        g = (
            df.groupby("year")
            .agg(avg_temp_c=("temp_c_avg", "mean"), avg_max_c=("temp_c_max", "mean"), avg_min_c=("temp_c_min", "mean"))
            .reset_index()
        )
        return {"series": g.to_dict(orient="records"), "metric": "temperature_trends", "engine": "pandas"}


def rainfall_analysis(region: str | None, year_from: int | None, year_to: int | None) -> dict[str, Any]:
    try:
        from spark_jobs.analytics import SparkAnalyticsService

        return SparkAnalyticsService().rainfall_analysis(region, year_from, year_to)
    except Exception:
        df = _load_df()
        if region and region != "all":
            df = df[df["region"] == region]
        if year_from:
            df = df[df["year"] >= year_from]
        if year_to:
            df = df[df["year"] <= year_to]
        g = (
            df.groupby(["region", "year"])
            .agg(total_mm=("rainfall_mm", "sum"), avg_daily_mm=("rainfall_mm", "mean"))
            .reset_index()
        )
        return {"series": g.to_dict(orient="records"), "metric": "rainfall", "engine": "pandas"}


def anomalies(region: str | None) -> dict[str, Any]:
    try:
        from spark_jobs.analytics import SparkAnalyticsService

        return SparkAnalyticsService().seasonal_anomalies(region)
    except Exception:
        df = _load_df()
        if region and region != "all":
            df = df[df["region"] == region]
        base = df.groupby("month")["temp_c_avg"].mean().rename("monthly_baseline")
        m = df.groupby(["year", "month"])["temp_c_avg"].mean().rename("monthly_temp").reset_index()
        m = m.merge(base.reset_index(), on="month")
        m["anomaly"] = m["monthly_temp"] - m["monthly_baseline"]
        return {"series": m.to_dict(orient="records"), "metric": "monthly_anomaly", "engine": "pandas"}


def heatwave_summary(region: str | None, threshold_c: float = 32.0) -> dict[str, Any]:
    try:
        from spark_jobs.analytics import SparkAnalyticsService

        return SparkAnalyticsService().heatwave_days(region, threshold_c)
    except Exception:
        df = _load_df()
        if region and region != "all":
            df = df[df["region"] == region]
        hot = df[df["temp_c_max"] >= threshold_c]
        g = hot.groupby("year").size().rename("heatwave_days").reset_index()
        return {"series": g.to_dict(orient="records"), "threshold_c": threshold_c, "engine": "pandas"}


def correlation_analysis(region: str | None) -> dict[str, Any]:
    try:
        from spark_jobs.analytics import SparkAnalyticsService

        return SparkAnalyticsService().correlation_matrix(region)
    except Exception:
        df = _load_df()
        if region and region != "all":
            df = df[df["region"] == region]
        sample = df[["temp_c_avg", "humidity_pct", "rainfall_mm"]].sample(min(50_000, len(df)), random_state=42)
        c = sample.corr().round(4)
        return {"labels": list(c.columns), "matrix": c.values.tolist(), "engine": "pandas"}


def ml_temperature_forecast(years_ahead: int = 10) -> dict[str, Any]:
    df = _load_df()
    yearly = df.groupby("year")["temp_c_avg"].mean().reset_index()
    X = yearly["year"].values.reshape(-1, 1)
    y = yearly["temp_c_avg"].values
    from sklearn.linear_model import LinearRegression

    model = LinearRegression().fit(X, y)
    last_year = int(yearly["year"].max())
    future_years = np.arange(last_year + 1, last_year + 1 + years_ahead).reshape(-1, 1)
    pred = model.predict(future_years)
    return {
        "model": "linear_regression",
        "coef_c_per_year": float(model.coef_[0]),
        "intercept": float(model.intercept_),
        "historical": yearly.rename(columns={"temp_c_avg": "avg_temp_c"}).to_dict(orient="records"),
        "forecast": [{"year": int(fy[0]), "predicted_avg_temp_c": float(pt)} for fy, pt in zip(future_years, pred)],
    }


def map_points(year: int | None, region: str | None) -> dict[str, Any]:
    df = _load_df()
    if year:
        df = df[df["year"] == year]
    if region and region != "all":
        df = df[df["region"] == region]
    g = (
        df.groupby(["station_id", "region", "latitude", "longitude"], as_index=False)
        .agg(avg_temp_c=("temp_c_avg", "mean"), total_rain_mm=("rainfall_mm", "sum"))
        .head(500)
    )
    return {"points": g.to_dict(orient="records")}


def heatmap_grid(year: int, region: str | None) -> dict[str, Any]:
    df = _load_df()
    df = df[df["year"] == year]
    if region and region != "all":
        df = df[df["region"] == region]
    pivot = (
        df.pivot_table(values="temp_c_avg", index="month", columns="region", aggfunc="mean")
        .sort_index()
        .round(2)
        .fillna(0)
    )
    months = [str(m) for m in pivot.index.tolist()]
    regions = list(pivot.columns)
    values = pivot.values.tolist()
    return {"year": year, "months": months, "regions": regions, "values": values}
