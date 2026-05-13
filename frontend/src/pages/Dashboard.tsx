import { motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { fadeUp, stagger } from "@/animations/variants";
import { AnimatedNumber } from "@/components/AnimatedNumber";
import { ClimateMap } from "@/components/ClimateMap";
import { FilterBar } from "@/components/FilterBar";
import { LiveFeed } from "@/components/LiveFeed";
import { StatCard } from "@/components/StatCard";
import { AnomalyChart } from "@/charts/AnomalyChart";
import { ClimateHeatmap } from "@/charts/ClimateHeatmap";
import { ForecastChart } from "@/charts/ForecastChart";
import { RainfallChart } from "@/charts/RainfallChart";
import { TemperatureChart } from "@/charts/TemperatureChart";
import {
  api,
  downloadPdf,
  type AnomalyRow,
  type RainRow,
  type TempPoint,
} from "@/lib/api";

export function Dashboard() {
  const [region, setRegion] = useState("all");
  const [yearFrom, setYearFrom] = useState(1990);
  const [yearTo, setYearTo] = useState(2023);
  const [heatmapYear, setHeatmapYear] = useState(2015);

  const [temps, setTemps] = useState<TempPoint[]>([]);
  const [rain, setRain] = useState<RainRow[]>([]);
  const [anom, setAnom] = useState<AnomalyRow[]>([]);
  const [heatmap, setHeatmap] = useState<{
    months: string[];
    regions: string[];
    values: number[][];
    year: number;
  }>({ months: [], regions: [], values: [], year: heatmapYear });
  const [forecast, setForecast] = useState<{
    historical: { year: number; avg_temp_c: number }[];
    forecast: { year: number; predicted_avg_temp_c: number }[];
    coef_c_per_year: number;
  }>({ historical: [], forecast: [], coef_c_per_year: 0 });
  const [corr, setCorr] = useState<{ labels: string[]; matrix: number[][] }>({
    labels: [],
    matrix: [],
  });
  const [mapPts, setMapPts] = useState<
    { latitude: number; longitude: number; avg_temp_c: number; region: string }[]
  >([]);
  const [loading, setLoading] = useState(true);

  const regionParam = region === "all" ? undefined : region;

  useEffect(() => {
    let cancel = false;
    setLoading(true);
    (async () => {
      try {
        const [t, r, a, h, f, c, m] = await Promise.all([
          api.temperatureTrends(regionParam, yearFrom, yearTo),
          api.rainfall(regionParam, yearFrom, yearTo),
          api.anomalies(regionParam),
          api.heatmap(heatmapYear, regionParam),
          api.forecast(18),
          api.correlation(regionParam),
          api.mapPoints(heatmapYear, regionParam),
        ]);
        if (cancel) return;
        setTemps(t.series);
        setRain(r.series);
        setAnom(a.series);
        setHeatmap(h);
        setForecast(f);
        setCorr(c);
        setMapPts(m.points);
      } catch (e) {
        console.error(e);
      } finally {
        if (!cancel) setLoading(false);
      }
    })();
    return () => {
      cancel = true;
    };
  }, [regionParam, yearFrom, yearTo, heatmapYear]);

  const stats = useMemo(() => {
    const last = temps[temps.length - 1];
    const first = temps[0];
    const delta = last && first ? last.avg_temp_c - first.avg_temp_c : 0;
    const avgRain = rain.length ? rain.reduce((s, x) => s + x.total_mm, 0) / rain.length : 0;
    return { delta, avgRain, lastYear: last?.year ?? "—", deltaStr: delta };
  }, [temps, rain]);

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950">
      <div className="pointer-events-none absolute inset-0 bg-hero-glow" />
      <div className="pointer-events-none absolute inset-0 bg-grid-fade bg-[length:48px_48px] opacity-[0.35]" />
      <div className="relative z-10 mx-auto max-w-[1440px] px-4 pb-24 pt-10 md:px-8">
        <motion.header
          className="mb-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between"
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
        >
          <div>
            <motion.p
              className="text-xs font-semibold uppercase tracking-[0.35em] text-sky-300/90"
              layoutId="badge"
            >
              Big data · Spark · Kafka
            </motion.p>
            <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight text-white md:text-5xl">
              <span className="text-gradient">Climate Change</span> Analytics
            </h1>
            <p className="mt-3 max-w-2xl text-base text-slate-400">
              Historical weather intelligence with PySpark pipelines, Parquet lake files, PostgreSQL serving,
              and a live Kafka feed — rendered as a premium, motion-driven control center.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <motion.button
              type="button"
              onClick={() => downloadPdf(regionParam)}
              className="rounded-2xl border border-white/10 bg-white/[0.06] px-5 py-3 text-sm font-medium text-white shadow-glass backdrop-blur-xl transition hover:border-sky-400/40 hover:bg-white/[0.1]"
              whileHover={{ scale: 1.03, y: -2 }}
              whileTap={{ scale: 0.98 }}
            >
              Download PDF report
            </motion.button>
            <motion.div
              className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200"
              animate={{ boxShadow: ["0 0 0 0 rgba(52,211,153,0.35)", "0 0 0 12px rgba(52,211,153,0)"] }}
              transition={{ duration: 2.2, repeat: Infinity }}
            >
              API online
            </motion.div>
          </div>
        </motion.header>

        <FilterBar
          region={region}
          onRegion={setRegion}
          yearFrom={yearFrom}
          yearTo={yearTo}
          onYearFrom={setYearFrom}
          onYearTo={setYearTo}
          heatmapYear={heatmapYear}
          onHeatmapYear={setHeatmapYear}
        />

        <motion.section
          className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4"
          variants={stagger}
          initial="hidden"
          animate="show"
        >
          <motion.div variants={fadeUp}>
            <StatCard title="Δ Avg temperature" subtitle="First vs last year in range" accent="blue">
              <AnimatedNumber value={stats.deltaStr} decimals={2} suffix=" °C" />
            </StatCard>
          </motion.div>
          <motion.div variants={fadeUp}>
            <StatCard title="Trend coefficient" subtitle="Linear regression (°C / year)" accent="violet">
              <AnimatedNumber value={forecast.coef_c_per_year} decimals={4} />
            </StatCard>
          </motion.div>
          <motion.div variants={fadeUp}>
            <StatCard title="Avg rainfall (sample)" subtitle="Mean of yearly regional totals" accent="mint">
              <AnimatedNumber value={stats.avgRain} decimals={0} suffix=" mm" />
            </StatCard>
          </motion.div>
          <motion.div variants={fadeUp}>
            <StatCard title="Latest year" subtitle="Series edge" accent="rose">
              <span className="text-4xl">{stats.lastYear}</span>
            </StatCard>
          </motion.div>
        </motion.section>

        <div className="mt-8 grid gap-6 xl:grid-cols-3">
          <div className="space-y-6 xl:col-span-2">
            <TemperatureChart data={temps} loading={loading} />
            <RainfallChart data={rain} />
            <div className="grid gap-6 lg:grid-cols-2">
              <AnomalyChart data={anom} />
              <ForecastChart historical={forecast.historical} forecast={forecast.forecast} />
            </div>
            <ClimateHeatmap
              months={heatmap.months}
              regions={heatmap.regions}
              values={heatmap.values}
              year={heatmap.year || heatmapYear}
            />
            <ClimateMap points={mapPts} />
          </div>
          <div className="space-y-6">
            <LiveFeed />
            <motion.div
              className="glass-panel p-5"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <h3 className="font-display text-lg font-semibold text-white">Correlation matrix</h3>
              <p className="text-sm text-slate-500">Pearson · temp / humidity / rainfall</p>
              <div className="mt-4 overflow-hidden rounded-xl border border-white/5">
                <table className="w-full border-collapse text-xs">
                  <thead className="bg-white/[0.04] text-slate-400">
                    <tr>
                      <th className="p-2 text-left" />
                      {corr.labels.map((l) => (
                        <th key={l} className="p-2">
                          {l.replace("_", " ")}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {corr.matrix.map((row, i) => (
                      <tr key={i} className="border-t border-white/5">
                        <td className="p-2 text-slate-400">{corr.labels[i]}</td>
                        {row.map((c, j) => (
                          <td key={j} className="p-2 text-center">
                            <motion.span
                              className="inline-block rounded-md px-2 py-1"
              style={{
                                background: `rgba(56,189,248,${0.12 + Math.abs(c) * 0.35})`,
                              }}
                              whileHover={{ scale: 1.08 }}
                            >
                              {c.toFixed(2)}
                            </motion.span>
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
