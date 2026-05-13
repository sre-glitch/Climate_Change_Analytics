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
import type { TempPoint } from "@/lib/api";

export function TemperatureChart({ data, loading }: { data: TempPoint[]; loading?: boolean }) {
  return (
    <motion.div
      className="glass-panel relative h-[340px] p-4 md:p-6"
      initial={{ opacity: 0.6, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
    >
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="font-display text-lg font-semibold text-white">Temperature trends</h3>
          <p className="text-sm text-slate-500">Yearly averages — big-data aggregation</p>
        </div>
        {loading && (
          <div className="h-2 w-32 overflow-hidden rounded-full bg-white/5">
            <motion.div
              className="h-full w-1/2 bg-gradient-to-r from-sky-400 to-violet-400"
              animate={{ x: ["-30%", "120%"] }}
              transition={{ repeat: Infinity, duration: 1.1, ease: "linear" }}
            />
          </div>
        )}
      </div>
      <ResponsiveContainer width="100%" height="85%">
        <AreaChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity={0.55} />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#a78bfa" stopOpacity={0.45} />
              <stop offset="100%" stopColor="#a78bfa" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 6" stroke="rgba(148,163,184,0.12)" vertical={false} />
          <XAxis dataKey="year" stroke="#64748b" tick={{ fill: "#94a3b8", fontSize: 11 }} />
          <YAxis stroke="#64748b" tick={{ fill: "#94a3b8", fontSize: 11 }} />
          <Tooltip
            contentStyle={{
              background: "rgba(15,23,42,0.92)",
              border: "1px solid rgba(148,163,184,0.2)",
              borderRadius: 12,
              boxShadow: "0 20px 60px rgba(0,0,0,0.45)",
            }}
            labelStyle={{ color: "#e2e8f0" }}
          />
          <Area
            type="monotone"
            dataKey="avg_max_c"
            stroke="#a78bfa"
            strokeWidth={2}
            fill="url(#g2)"
            dot={false}
            activeDot={{ r: 5 }}
            name="Avg max °C"
          />
          <Area
            type="monotone"
            dataKey="avg_temp_c"
            stroke="#38bdf8"
            strokeWidth={2.5}
            fill="url(#g1)"
            dot={false}
            activeDot={{ r: 5 }}
            name="Avg °C"
          />
        </AreaChart>
      </ResponsiveContainer>
    </motion.div>
  );
}
