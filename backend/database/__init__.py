from sqlalchemy import create_engine, UniqueConstraint
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, Session
from sqlalchemy import String, Date, Float, Integer
from datetime import date

from config import get_settings


class Base(DeclarativeBase):
    pass


class WeatherDaily(Base):
    __tablename__ = "weather_daily"
    __table_args__ = (
        UniqueConstraint("station_id", "obs_date", name="weather_daily_station_id_obs_date_key"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    station_id: Mapped[str] = mapped_column(String(32), nullable=False)
    region: Mapped[str] = mapped_column(String(64), nullable=False)
    obs_date: Mapped[date] = mapped_column(Date, nullable=False)
    temp_c_avg: Mapped[float | None] = mapped_column(Float)
    temp_c_max: Mapped[float | None] = mapped_column(Float)
    temp_c_min: Mapped[float | None] = mapped_column(Float)
    humidity_pct: Mapped[float | None] = mapped_column(Float)
    rainfall_mm: Mapped[float | None] = mapped_column(Float)
    latitude: Mapped[float | None] = mapped_column(Float)
    longitude: Mapped[float | None] = mapped_column(Float)


def get_engine():
    return create_engine(get_settings().database_url, pool_pre_ping=True)


def init_db():
    engine = get_engine()
    Base.metadata.create_all(engine)


def session_scope():
    return Session(get_engine())
