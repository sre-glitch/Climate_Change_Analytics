-- Historical daily weather (structured mirror of Parquet subset)
CREATE TABLE IF NOT EXISTS weather_daily (
    id SERIAL PRIMARY KEY,
    station_id VARCHAR(32) NOT NULL,
    region VARCHAR(64) NOT NULL,
    obs_date DATE NOT NULL,
    temp_c_avg DOUBLE PRECISION,
    temp_c_max DOUBLE PRECISION,
    temp_c_min DOUBLE PRECISION,
    humidity_pct DOUBLE PRECISION,
    rainfall_mm DOUBLE PRECISION,
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,
    UNIQUE (station_id, obs_date)
);

CREATE INDEX IF NOT EXISTS idx_weather_daily_date ON weather_daily (obs_date);
CREATE INDEX IF NOT EXISTS idx_weather_daily_region ON weather_daily (region);

CREATE TABLE IF NOT EXISTS analytics_cache (
    key VARCHAR(128) PRIMARY KEY,
    payload JSONB NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
