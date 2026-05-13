import { motion } from "framer-motion";
import { Fragment, useMemo } from "react";

function color(t: number, min: number, max: number) {
  const x = (t - min) / (max - min || 1);
  const h = 210 - x * 120;
  const s = 85;
  const l = 28 + x * 22;
  return `hsla(${h},${s}%,${l}%,0.92)`;
}

export function ClimateHeatmap({
  months,
  regions,
  values,
  year,
}: {
  months: string[];
  regions: string[];
  values: number[][];
  year: number;
}) {
  const { min, max } = useMemo(() => {
    const flat = values.flat();
    return { min: Math.min(...flat), max: Math.max(...flat) };
  }, [values]);

  return (
    <motion.div
      className="glass-panel p-4 md:p-6"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <h3 className="font-display text-lg font-semibold text-white">Climate intensity heatmap</h3>
          <p className="text-sm text-slate-500">Monthly average temperature — {year}</p>
        </div>
        <div className="hidden text-right text-xs text-slate-500 md:block">
          <div className="mb-1 h-2 w-40 rounded-full bg-gradient-to-r from-sky-900 via-violet-600 to-amber-400" />
          Cool → hot
        </div>
      </div>
      <div className="overflow-x-auto">
        <div
          className="grid min-w-[640px] gap-1"
          style={{
            gridTemplateColumns: `96px repeat(${regions.length}, minmax(64px,1fr))`,
          }}
        >
          <div />
          {regions.map((r) => (
            <div key={r} className="truncate px-1 text-center text-[10px] font-medium text-slate-400">
              {r.split(" ")[0]}
            </div>
          ))}
          {months.map((m, mi) => (
            <Fragment key={`row-${m}-${mi}`}>
              <div className="flex items-center text-xs text-slate-500">M{m}</div>
              {regions.map((_, ri) => {
                const v = values[mi]?.[ri] ?? 0;
                return (
                  <motion.div
                    key={`${m}-${ri}`}
                    className="relative h-10 rounded-lg border border-white/5"
                    style={{ backgroundColor: color(v, min, max) }}
                    whileHover={{ scale: 1.04, zIndex: 2 }}
                    transition={{ type: "spring", stiffness: 400, damping: 24 }}
                  >
                    <span className="absolute inset-0 flex items-center justify-center text-[11px] font-medium text-white/90">
                      {v.toFixed(0)}
                    </span>
                  </motion.div>
                );
              })}
            </Fragment>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
