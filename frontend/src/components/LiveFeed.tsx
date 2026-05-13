import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { liveStream } from "@/lib/api";

type Ev = Record<string, unknown>;

export function LiveFeed() {
  const [items, setItems] = useState<Ev[]>([]);

  useEffect(() => {
    const stop = liveStream((data) => {
      setItems((prev) => [{ ...data }, ...prev].slice(0, 12));
    });
    return stop;
  }, []);

  return (
    <div className="glass-panel h-full overflow-hidden p-4">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.25em] text-slate-400">Live stream</p>
          <p className="text-sm text-slate-500">Kafka-simulated readings</p>
        </div>
        <span className="relative flex h-2.5 w-2.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400/70" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
        </span>
      </div>
      <div className="max-h-[320px] space-y-2 overflow-y-auto pr-1">
        <AnimatePresence initial={false}>
          {items.map((ev, i) => (
            <motion.div
              key={`${String(ev.ts)}-${i}`}
              layout
              initial={{ opacity: 0, x: 16, scale: 0.98 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ type: "spring", stiffness: 380, damping: 28 }}
              className="rounded-xl border border-white/5 bg-white/[0.03] px-3 py-2 text-xs text-slate-300"
            >
              <div className="flex justify-between gap-2">
                <span className="font-medium text-slate-100">{String(ev.region ?? "")}</span>
                <span className="text-slate-500">{String(ev.ts ?? "").slice(11, 19)}</span>
              </div>
              <div className="mt-1 flex flex-wrap gap-2 text-[11px] text-slate-400">
                <span className="rounded-md bg-sky-500/10 px-2 py-0.5 text-sky-200">
                  {Number(ev.temp_c).toFixed(1)}°C
                </span>
                <span className="rounded-md bg-violet-500/10 px-2 py-0.5 text-violet-200">
                  {Number(ev.humidity_pct).toFixed(0)}% RH
                </span>
                {ev.synthetic ? (
                  <span className="rounded-md bg-amber-500/10 px-2 py-0.5 text-amber-200">demo</span>
                ) : null}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
