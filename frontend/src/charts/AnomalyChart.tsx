import { motion } from "framer-motion";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { AnomalyRow } from "@/lib/api";
import { useMemo } from "react";

export function AnomalyChart({ data }: { data: AnomalyRow[] }) {
  const series = useMemo(() => {
    return data
      .filter((_, i) => i % 3 === 0)
      .map((r) => ({
        label: `${r.year}-${r.month}`,
        anomaly: r.anomaly,
      }))
      .slice(-120);
  }, [data]);

  return (
    <motion.div className="glass-panel h-[300px] p-4 md:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div className="mb-4">
        <h3 className="font-display text-lg font-semibold text-white">Seasonal anomaly signal</h3>
        <p className="text-sm text-slate-500">Deviation from long-run monthly baseline (PySpark / Pandas)</p>
      </div>
      <ResponsiveContainer width="100%" height="78%">
        <AreaChart data={series}>
          <defs>
            <linearGradient id="ga" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#34d399" stopOpacity={0.5} />
              <stop offset="100%" stopColor="#34d399" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 6" stroke="rgba(148,163,184,0.12)" vertical={false} />
          <XAxis dataKey="label" hide />
          <YAxis stroke="#64748b" tick={{ fill: "#94a3b8", fontSize: 11 }} />
          <Tooltip
            contentStyle={{
              background: "rgba(15,23,42,0.92)",
              border: "1px solid rgba(148,163,184,0.2)",
              borderRadius: 12,
            }}
          />
          <Area type="monotone" dataKey="anomaly" stroke="#34d399" fill="url(#ga)" strokeWidth={2} />
        </AreaChart>
      </ResponsiveContainer>
    </motion.div>
  );
}
