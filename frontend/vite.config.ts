import path from "path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { "@": path.resolve(__dirname, "src") },
  },
  server: {
    port: 5173,
    proxy: {
      "/temperature-trends": "http://127.0.0.1:8000",
      "/rainfall-analysis": "http://127.0.0.1:8000",
      "/anomalies": "http://127.0.0.1:8000",
      "/live-data-stream": "http://127.0.0.1:8000",
      "/heatwaves": "http://127.0.0.1:8000",
      "/correlation": "http://127.0.0.1:8000",
      "/heatmap": "http://127.0.0.1:8000",
      "/forecast": "http://127.0.0.1:8000",
      "/regions": "http://127.0.0.1:8000",
      "/map-points": "http://127.0.0.1:8000",
      "/reports": "http://127.0.0.1:8000",
      "/health": "http://127.0.0.1:8000",
    },
  },
});
