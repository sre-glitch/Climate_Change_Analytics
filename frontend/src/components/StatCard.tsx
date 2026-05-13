import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { cardHover } from "@/animations/variants";
import { clsx } from "clsx";

export function StatCard({
  title,
  subtitle,
  children,
  accent = "blue",
  className,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  accent?: "blue" | "violet" | "mint" | "rose";
  className?: string;
}) {
  const ring =
    accent === "blue"
      ? "from-sky-500/25 to-cyan-400/5"
      : accent === "violet"
        ? "from-violet-500/25 to-fuchsia-400/5"
        : accent === "mint"
          ? "from-emerald-500/25 to-teal-400/5"
          : "from-rose-500/25 to-orange-400/5";

  return (
    <motion.div
      className={clsx("glass-panel relative overflow-hidden p-6", className)}
      variants={cardHover}
      initial="rest"
      whileHover="hover"
      animate="rest"
    >
      <div
        className={clsx(
          "pointer-events-none absolute inset-0 bg-gradient-to-br opacity-90",
          ring
        )}
      />
      <div className="relative">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-slate-400">{title}</p>
        {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
        <div className="mt-4 text-3xl font-semibold tracking-tight text-white md:text-4xl">{children}</div>
      </div>
      <motion.div
        className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-gradient-to-br from-white/10 to-transparent blur-2xl"
        animate={{ rotate: [0, 360] }}
        transition={{ duration: 28, repeat: Infinity, ease: "linear" }}
      />
    </motion.div>
  );
}
