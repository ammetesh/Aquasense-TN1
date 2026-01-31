import { MapContainer, TileLayer, CircleMarker, Tooltip } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { RIVER_COORDS } from "../data/rivers";

export default function TNMap({ store }) {
  return (
    <MapContainer
      center={[11.1271, 78.6569]} // Tamil Nadu center
      zoom={7}
      scrollWheelZoom={true}
      className="h-[500px] w-full rounded-2xl border border-white/10"
    >
      {/* Base OpenStreetMap Layer */}
      <TileLayer
        attribution="© OpenStreetMap contributors"
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {/* River Markers */}
      {RIVER_COORDS.map((river) => {
        const wqi = store?.[river.id]?.slice(-1)[0]?.wqi ?? 50;

        const color =
          wqi > 80 ? "#ef4444" : // red
          wqi > 50 ? "#f59e0b" : // amber
          "#10b981";            // green

        return (
          <CircleMarker
            key={river.id}
            center={[river.lat, river.lng]}
            radius={10}
            pathOptions={{
              color,
              fillColor: color,
              fillOpacity: 0.7,
            }}
          >
            <Tooltip direction="top" offset={[0, -10]} opacity={1}>
              <div>
                <strong>{river.name}</strong><br />
                Region: {river.region}<br />
                WQI: {wqi}
              </div>
            </Tooltip>
          </CircleMarker>
        );
      })}
    </MapContainer>
  );
}
