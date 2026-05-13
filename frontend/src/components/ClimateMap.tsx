import { motion } from "framer-motion";
import { useMemo } from "react";
import { CircleMarker, MapContainer, TileLayer, Tooltip } from "react-leaflet";
import "leaflet/dist/leaflet.css";

type Pt = { latitude: number; longitude: number; avg_temp_c: number; region: string };

function tempColor(t: number) {
  const x = Math.min(1, Math.max(0, (t + 5) / 45));
  const h = 200 - x * 160;
  return `hsl(${h},85%,55%)`;
}

export function ClimateMap({ points }: { points: Pt[] }) {
  const center = useMemo(() => {
    if (!points.length) return [20, 0] as [number, number];
    const lat = points.reduce((s, p) => s + p.latitude, 0) / points.length;
    const lon = points.reduce((s, p) => s + p.longitude, 0) / points.length;
    return [lat, lon] as [number, number];
  }, [points]);

  return (
    <motion.div
      className="glass-panel overflow-hidden p-0"
      initial={{ opacity: 0, scale: 0.985 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.45 }}
    >
      <div className="flex items-center justify-between px-5 pb-2 pt-5">
        <div>
          <h3 className="font-display text-lg font-semibold text-white">Geospatial climate layer</h3>
          <p className="text-sm text-slate-500">Station aggregates — Leaflet + OpenStreetMap</p>
        </div>
      </div>
      <div className="map-tiles relative z-0 h-[360px] w-full">
        <MapContainer center={center} zoom={2} scrollWheelZoom className="h-full w-full" style={{ minHeight: 360 }}>
          <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
          {points.map((p) => (
            <CircleMarker
              key={`${p.latitude}-${p.longitude}-${p.region}`}
              center={[p.latitude, p.longitude]}
              radius={6 + Math.min(10, Math.abs(p.avg_temp_c) / 3)}
              pathOptions={{ color: tempColor(p.avg_temp_c), fillColor: tempColor(p.avg_temp_c), fillOpacity: 0.55 }}
            >
              <Tooltip direction="top" opacity={0.95}>
                <div className="text-xs">
                  <div className="font-semibold">{p.region}</div>
                  <div>{p.avg_temp_c.toFixed(2)} °C avg</div>
                </div>
              </Tooltip>
            </CircleMarker>
          ))}
        </MapContainer>
      </div>
    </motion.div>
  );
}
