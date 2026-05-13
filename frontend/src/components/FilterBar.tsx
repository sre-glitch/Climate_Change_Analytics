import { motion } from "framer-motion";

const regions = [
  "all",
  "North America",
  "Europe",
  "Asia",
  "South America",
  "Africa",
  "Oceania",
];

export function FilterBar({
  region,
  onRegion,
  yearFrom,
  yearTo,
  onYearFrom,
  onYearTo,
  heatmapYear,
  onHeatmapYear,
}: {
  region: string;
  onRegion: (r: string) => void;
  yearFrom: number;
  yearTo: number;
  onYearFrom: (y: number) => void;
  onYearTo: (y: number) => void;
  heatmapYear: number;
  onHeatmapYear: (y: number) => void;
}) {
  return (
    <motion.div
      layout
      className="glass-panel flex flex-col gap-4 p-4 md:flex-row md:items-end md:justify-between"
    >
      <div className="flex flex-1 flex-col gap-2">
        <label className="text-xs font-medium uppercase tracking-widest text-slate-400">Region</label>
        <select
          value={region}
          onChange={(e) => onRegion(e.target.value)}
          className="w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-2.5 text-sm text-slate-100 outline-none ring-2 ring-transparent transition focus:ring-sky-500/40"
        >
          {regions.map((r) => (
            <option key={r} value={r}>
              {r === "all" ? "All regions" : r}
            </option>
          ))}
        </select>
      </div>
      <div className="grid flex-1 grid-cols-2 gap-3 md:max-w-md">
        <div className="flex flex-col gap-2">
          <label className="text-xs font-medium uppercase tracking-widest text-slate-400">From</label>
          <input
            type="number"
            value={yearFrom}
            onChange={(e) => onYearFrom(Number(e.target.value))}
            className="rounded-xl border border-white/10 bg-slate-950/60 px-3 py-2 text-sm outline-none ring-2 ring-transparent focus:ring-violet-500/40"
          />
        </div>
        <div className="flex flex-col gap-2">
          <label className="text-xs font-medium uppercase tracking-widest text-slate-400">To</label>
          <input
            type="number"
            value={yearTo}
            onChange={(e) => onYearTo(Number(e.target.value))}
            className="rounded-xl border border-white/10 bg-slate-950/60 px-3 py-2 text-sm outline-none ring-2 ring-transparent focus:ring-violet-500/40"
          />
        </div>
      </div>
      <div className="flex flex-col gap-2 md:w-48">
        <label className="text-xs font-medium uppercase tracking-widest text-slate-400">Heatmap year</label>
        <input
          type="range"
          min={1980}
          max={2023}
          value={heatmapYear}
          onChange={(e) => onHeatmapYear(Number(e.target.value))}
          className="accent-sky-400"
        />
        <span className="text-center text-sm text-slate-300">{heatmapYear}</span>
      </div>
    </motion.div>
  );
}
