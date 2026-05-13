const prefix = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

function buildUrl(path: string, params?: Record<string, string | number | undefined>) {
  const sp = new URLSearchParams();
  if (params) {
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== "") sp.set(k, String(v));
    });
  }
  const q = sp.toString();
  return `${prefix}${path}${q ? `?${q}` : ""}`;
}

async function get<T>(path: string, params?: Record<string, string | number | undefined>): Promise<T> {
  const res = await fetch(buildUrl(path, params));
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  return res.json() as Promise<T>;
}

export type TempPoint = {
  year: number;
  avg_temp_c: number;
  avg_max_c?: number;
  avg_min_c?: number;
};

export type RainRow = {
  region: string;
  year: number;
  total_mm: number;
  avg_daily_mm: number;
};

export type AnomalyRow = {
  year: number;
  month: number;
  monthly_temp?: number;
  monthly_baseline?: number;
  anomaly: number;
};

export const api = {
  temperatureTrends: (region?: string, year_from?: number, year_to?: number) =>
    get<{ series: TempPoint[] }>("/temperature-trends", { region, year_from, year_to }),
  rainfall: (region?: string, year_from?: number, year_to?: number) =>
    get<{ series: RainRow[] }>("/rainfall-analysis", { region, year_from, year_to }),
  anomalies: (region?: string) => get<{ series: AnomalyRow[] }>("/anomalies", { region }),
  heatwaves: (region?: string) =>
    get<{ series: { year: number; heatwave_days: number }[] }>("/heatwaves", { region }),
  correlation: (region?: string) =>
    get<{ labels: string[]; matrix: number[][] }>("/correlation", { region }),
  heatmap: (year: number, region?: string) =>
    get<{ months: string[]; regions: string[]; values: number[][]; year: number }>("/heatmap", {
      year,
      region,
    }),
  forecast: (years_ahead?: number) =>
    get<{
      forecast: { year: number; predicted_avg_temp_c: number }[];
      coef_c_per_year: number;
    }>("/forecast", { years_ahead }),
  regions: () => get<{ regions: string[] }>("/regions"),
  mapPoints: (year?: number, region?: string) =>
    get<{ points: { latitude: number; longitude: number; avg_temp_c: number; region: string }[] }>(
      "/map-points",
      { year, region }
    ),
  health: () => get<{ status: string }>("/health"),
};

export function liveStream(onMessage: (data: Record<string, unknown>) => void) {
  const url = buildUrl("/live-data-stream");
  const es = new EventSource(url);
  es.onmessage = (ev) => {
    try {
      onMessage(JSON.parse(ev.data));
    } catch {
      /* ignore */
    }
  };
  return () => es.close();
}

export function downloadPdf(region?: string) {
  const url = buildUrl("/reports/pdf", region ? { region } : undefined);
  window.open(url, "_blank");
}
