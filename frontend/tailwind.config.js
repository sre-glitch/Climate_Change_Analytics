/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["DM Sans", "Inter", "system-ui", "sans-serif"],
        display: ["Outfit", "Inter", "system-ui", "sans-serif"],
      },
      colors: {
        glass: {
          border: "rgba(255,255,255,0.08)",
          highlight: "rgba(255,255,255,0.06)",
        },
        accent: {
          blue: "#38bdf8",
          violet: "#a78bfa",
          mint: "#34d399",
          rose: "#fb7185",
        },
      },
      backgroundImage: {
        "grid-fade":
          "linear-gradient(to right, rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.04) 1px, transparent 1px)",
        "hero-glow":
          "radial-gradient(ellipse 80% 50% at 50% -20%, rgba(56,189,248,0.35), transparent), radial-gradient(ellipse 60% 40% at 100% 0%, rgba(167,139,250,0.2), transparent)",
      },
      boxShadow: {
        glass: "0 8px 32px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.06)",
        lift: "0 24px 80px rgba(0,0,0,0.55)",
      },
      animation: {
        shimmer: "shimmer 2.5s linear infinite",
      },
      keyframes: {
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
      },
    },
  },
  plugins: [],
};
