"""PySpark analytics over Parquet weather history."""
from __future__ import annotations

import json
from functools import lru_cache
from pathlib import Path
from typing import Any

from pyspark.sql import DataFrame, SparkSession, functions as F
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from config import get_settings


def _spark() -> SparkSession:
    s = get_settings()
    return (
        SparkSession.builder.appName("ClimateAnalytics")
        .master(s.spark_master)
        .config("spark.sql.shuffle.partitions", "8")
        .config("spark.driver.memory", "2g")
        .getOrCreate()
    )


@lru_cache(maxsize=1)
def _session() -> SparkSession:
    return _spark()


class SparkAnalyticsService:
    def __init__(self, parquet_path: Path | None = None):
        self.path = Path(parquet_path or get_settings().parquet_path)
        self.spark = _session()

    def _df(self) -> DataFrame:
        if not self.path.exists():
            raise FileNotFoundError(f"Parquet not found: {self.path}")
        return self.spark.read.parquet(str(self.path))

    def temperature_trends(
        self,
        region: str | None = None,
        year_from: int | None = None,
        year_to: int | None = None,
    ) -> dict[str, Any]:
        df = self._df()
        if region and region != "all":
            df = df.filter(F.col("region") == region)
        if year_from:
            df = df.filter(F.col("year") >= year_from)
        if year_to:
            df = df.filter(F.col("year") <= year_to)
        yearly = (
            df.groupBy("year")
            .agg(
                F.avg("temp_c_avg").alias("avg_temp_c"),
                F.avg("temp_c_max").alias("avg_max_c"),
                F.avg("temp_c_min").alias("avg_min_c"),
            )
            .orderBy("year")
        )
        rows = [r.asDict() for r in yearly.collect()]
        for r in rows:
            for k, v in list(r.items()):
                if v is not None and hasattr(v, "as_tuple"):
                    r[k] = float(v)
                elif hasattr(v, "item"):
                    r[k] = float(v.item())
        return {"series": rows, "metric": "temperature_trends"}

    def rainfall_analysis(
        self,
        region: str | None = None,
        year_from: int | None = None,
        year_to: int | None = None,
    ) -> dict[str, Any]:
        df = self._df()
        if region and region != "all":
            df = df.filter(F.col("region") == region)
        if year_from:
            df = df.filter(F.col("year") >= year_from)
        if year_to:
            df = df.filter(F.col("year") <= year_to)
        by_region = (
            df.groupBy("region", "year")
            .agg(F.sum("rainfall_mm").alias("total_mm"), F.avg("rainfall_mm").alias("avg_daily_mm"))
            .orderBy("region", "year")
        )
        rows = []
        for r in by_region.collect():
            d = r.asDict()
            for k, v in list(d.items()):
                if v is not None and hasattr(v, "as_tuple"):
                    d[k] = float(v)
                elif hasattr(v, "item"):
                    d[k] = float(v.item())
            rows.append(d)
        return {"series": rows, "metric": "rainfall"}

    def seasonal_anomalies(self, region: str | None = None) -> dict[str, Any]:
        df = self._df()
        if region and region != "all":
            df = df.filter(F.col("region") == region)
        baseline = df.groupBy("month").agg(F.avg("temp_c_avg").alias("monthly_baseline"))
        monthly = df.groupBy("year", "month").agg(F.avg("temp_c_avg").alias("monthly_temp"))
        j = monthly.join(baseline, "month").withColumn("anomaly", F.col("monthly_temp") - F.col("monthly_baseline"))
        rows = []
        for r in j.orderBy("year", "month").collect():
            d = r.asDict()
            for k, v in list(d.items()):
                if v is not None and hasattr(v, "as_tuple"):
                    d[k] = float(v)
                elif hasattr(v, "item"):
                    d[k] = float(v.item())
            rows.append(d)
        return {"series": rows, "metric": "monthly_anomaly"}

    def heatwave_days(self, region: str | None = None, threshold_c: float = 32.0) -> dict[str, Any]:
        df = self._df()
        if region and region != "all":
            df = df.filter(F.col("region") == region)
        hot = df.filter(F.col("temp_c_max") >= threshold_c)
        yearly = hot.groupBy("year").agg(F.count("*").alias("heatwave_days")).orderBy("year")
        rows = [r.asDict() for r in yearly.collect()]
        for r in rows:
            r["heatwave_days"] = int(r["heatwave_days"])
        return {"series": rows, "threshold_c": threshold_c}

    def correlation_matrix(self, region: str | None = None) -> dict[str, Any]:
        df = self._df()
        if region and region != "all":
            df = df.filter(F.col("region") == region)
        sample = df.select("temp_c_avg", "humidity_pct", "rainfall_mm").sample(False, 0.05, 42)
        pdf = sample.toPandas()
        corr = pdf.corr().round(4)
        return {"labels": list(corr.columns), "matrix": corr.values.tolist()}


def pandas_fallback_temperature(parquet_path: Path, **kwargs) -> dict[str, Any]:
    import pandas as pd

    df = pd.read_parquet(parquet_path)
    r = kwargs.get("region")
    if r and r != "all":
        df = df[df["region"] == r]
    yf = kwargs.get("year_from")
    yt = kwargs.get("year_to")
    if yf:
        df = df[df["year"] >= yf]
    if yt:
        df = df[df["year"] <= yt]
    g = df.groupby("year").agg(avg_temp_c=("temp_c_avg", "mean"), avg_max_c=("temp_c_max", "mean"), avg_min_c=("temp_c_min", "mean")).reset_index()
    return {"series": g.to_dict(orient="records"), "metric": "temperature_trends", "engine": "pandas"}
