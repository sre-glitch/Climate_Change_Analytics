import { motion } from "framer-motion";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export function ForecastChart({
  historical,
  forecast,
}: {
  historical: { year: number; avg_temp_c: number }[];
  forecast: { year: number; predicted_avg_temp_c: number }[];
}) {
  const hist = historical.slice(-35).map((h) => ({
    year: h.year,
    hist: h.avg_temp_c,
    pred: null as number | null,
  }));
  const fc = forecast.map((f) => ({
    year: f.year,
    hist: null as number | null,
    pred: f.predicted_avg_temp_c,
  }));
  const data = [...hist, ...fc].sort((a, b) => a.year - b.year);

  return (
    <motion.div className="glass-panel h-[320px] p-4 md:p-6" layout>
      <div className="mb-4">
        <h3 className="font-display text-lg font-semibold text-white">AI projection</h3>
        <p className="text-sm text-slate-500">Linear regression on yearly average temperature</p>
      </div>
      <ResponsiveContainer width="100%" height="78%">
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 6" stroke="rgba(148,163,184,0.12)" />
          <XAxis dataKey="year" stroke="#64748b" tick={{ fill: "#94a3b8", fontSize: 11 }} />
          <YAxis stroke="#64748b" tick={{ fill: "#94a3b8", fontSize: 11 }} domain={["auto", "auto"]} />
          <Tooltip
            contentStyle={{
              background: "rgba(15,23,42,0.92)",
              border: "1px solid rgba(148,163,184,0.2)",
              borderRadius: 12,
            }}
          />
          <Legend />
          <Line
            type="monotone"
            dataKey="hist"
            name="Historical"
            stroke="#38bdf8"
            strokeWidth={2.5}
            dot={false}
            connectNulls
          />
          <Line
            type="monotone"
            dataKey="pred"
            name="Forecast"
            stroke="#a78bfa"
            strokeWidth={2.5}
            strokeDasharray="6 6"
            dot={{ r: 3 }}
            connectNulls
          />
        </LineChart>
      </ResponsiveContainer>
    </motion.div>
  );
}
