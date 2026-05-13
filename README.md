# Climate Change Data Analytics — Historical Weather Big Data

Production-style portfolio system: **PySpark** analytics on **Parquet**, **PostgreSQL** for structured serving, **Kafka** for streaming simulation, **FastAPI** APIs, and a **React + Vite** dashboard with **Framer Motion**, **Recharts**, and **Leaflet**.

## Architecture

```mermaid
flowchart LR
  subgraph ingest [Ingestion]
    CSV[CSV / external sources]
    Pandas[Pandas preprocess]
    Parquet[(Parquet lake)]
    PG[(PostgreSQL)]
  end
  subgraph stream [Streaming]
    KP[Kafka producer]
    K[(Kafka topic)]
    KC[Consumer buffer]
  end
  subgraph compute [Analytics]
    SP[PySpark jobs]
    ML[sklearn forecast]
  end
  subgraph api [API]
    FA[FastAPI]
    SSE[SSE live stream]
    PDF[PDF reports]
  end
  subgraph ui [UI]
    R[React dashboard]
  end
  CSV --> Pandas --> Parquet
  Pandas --> PG
  Parquet --> SP
  SP --> FA
  ML --> FA
  KP --> K --> KC --> SSE
  FA --> R
  SSE --> R
  FA --> PDF
```

## Tech stack (strict)

| Layer | Stack |
| --- | --- |
| Big data | Python, **PySpark**, **Pandas**, **Kafka** (simulated stream) |
| API | **FastAPI** |
| Storage | **PostgreSQL**, **Parquet** |
| UI | **React (Vite)**, **Tailwind CSS**, **Framer Motion**, **Recharts**, **Leaflet** |

## Prerequisites

- **Python 3.11+** (3.13 tested)
- **Node.js 20+**
- **Java 11+** (required for PySpark; Spark downloads JARs on first use)
- **Docker Desktop** (optional, for PostgreSQL + Kafka via Compose)

### Sample / real datasets

- **Bundled generator**: `backend/data_pipeline/generate_sample_data.py` creates a large realistic CSV (multi-region, long-range warming trend).
- **Public sources** (swap into pipeline as needed):
  - [NOAA GHCN-Daily](https://www.ncei.noaa.gov/products/land-based-station/global-historical-climatology-network-daily)
  - [NASA GISS Surface Temperature Analysis](https://data.giss.nasa.gov/gistemp/)
  - Copernicus **ERA5** reanalysis (via CDS API)

## Quick start

### 1. Infrastructure (optional but recommended)

From the project root:

```bash
docker compose up -d
```

This starts **PostgreSQL** (`localhost:5432`, user `climate`, password `climate_secret`, DB `climate_analytics`) and **Kafka** (`localhost:9092`).

### 2. Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate          # Windows
pip install -r requirements.txt
copy .env.example .env          # adjust if needed
```

Generate data and Parquet:

```bash
python data_pipeline/generate_sample_data.py --out data/raw/weather_history.csv
python data_pipeline/preprocess_and_store.py --pg-sample 400000
```

Use `--pg-sample 0` to **only** build Parquet when Postgres is not running.

Run the API:

```bash
python run.py
# or: uvicorn api.main:app --reload --host 0.0.0.0 --port 8000
```

Key endpoints:

- `GET /temperature-trends`
- `GET /rainfall-analysis`
- `GET /anomalies`
- `GET /live-data-stream` (SSE; Kafka + demo pulses)
- `GET /forecast` (linear regression)
- `GET /reports/pdf`
- `GET /map-points`, `GET /heatmap`, `GET /correlation`, `GET /heatwaves`

### 3. Kafka producer (streaming simulation)

With Docker Kafka up:

```bash
cd backend
python kafka_stream/producer.py
```

The API consumer buffers events for the dashboard live panel.

### 4. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. The dev server proxies API routes to `http://127.0.0.1:8000`.

For a **direct** API URL (no proxy), create `frontend/.env`:

```env
VITE_API_URL=http://127.0.0.1:8000
```

## Project layout

```
climatechange/
├── backend/
│   ├── api/                 # FastAPI app, PDF, services
│   ├── data_pipeline/       # Generate CSV, preprocess, Parquet + PG
│   ├── spark_jobs/          # PySpark analytics
│   ├── kafka_stream/        # Producer + SSE buffer consumer
│   ├── database/            # SQLAlchemy models
│   ├── data/                # raw + processed (gitignored)
│   ├── run.py
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── pages/           # Dashboard
│   │   ├── components/      # Glass UI, map, live feed
│   │   ├── charts/          # Recharts
│   │   └── animations/      # Framer Motion presets
│   └── package.json
├── docker-compose.yml
└── README.md
```

## Windows + Spark notes

If PySpark warns about **winutils.exe**, either install a Hadoop winutils build and set `HADOOP_HOME`, or rely on the **automatic Pandas fallback** in `api/services.py` (used when Spark cannot start). Parquet and analytics still work.

## License

MIT (portfolio / educational use).
