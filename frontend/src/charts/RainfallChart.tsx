import { motion } from "framer-motion";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { RainRow } from "@/lib/api";
import { useMemo } from "react";

const palette = ["#38bdf8", "#a78bfa", "#34d399", "#fb7185", "#fbbf24", "#22d3ee"];

export function RainfallChart({ data }: { data: RainRow[] }) {
  const rolled = useMemo(() => {
    const byYear: Record<string, { year: number; regions: Record<string, number> }> = {};
    data.forEach((r) => {
      if (!byYear[r.year]) byYear[r.year] = { year: r.year, regions: {} };
      byYear[r.year].regions[r.region] = r.total_mm;
    });
    return Object.values(byYear)
      .sort((a, b) => a.year - b.year)
      .slice(-18)
      .map((row) => {
        const top = Object.entries(row.regions).sort((a, b) => b[1] - a[1])[0];
        return { year: row.year, total_mm: top ? top[1] : 0, region: top?.[0] ?? "" };
      });
  }, [data]);

  return (
    <motion.div
      className="glass-panel h-[340px] p-4 md:p-6"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.05, duration: 0.45 }}
    >
      <div className="mb-4">
        <h3 className="font-display text-lg font-semibold text-white">Rainfall comparison</h3>
        <p className="text-sm text-slate-500">Regional totals by year (top region / year)</p>
      </div>
      <ResponsiveContainer width="100%" height="82%">
        <BarChart data={rolled} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 6" stroke="rgba(148,163,184,0.12)" vertical={false} />
          <XAxis dataKey="year" stroke="#64748b" tick={{ fill: "#94a3b8", fontSize: 11 }} />
          <YAxis stroke="#64748b" tick={{ fill: "#94a3b8", fontSize: 11 }} />
          <Tooltip
            cursor={{ fill: "rgba(148,163,184,0.06)" }}
            contentStyle={{
              background: "rgba(15,23,42,0.92)",
              border: "1px solid rgba(148,163,184,0.2)",
              borderRadius: 12,
            }}
            formatter={(v: number, _n, p) => [`${v.toFixed(0)} mm`, String(p.payload.region)]}
          />
          <Bar dataKey="total_mm" radius={[10, 10, 6, 6]} name="Rainfall">
            {rolled.map((_, i) => (
              <Cell key={i} fill={palette[i % palette.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </motion.div>
  );
}
