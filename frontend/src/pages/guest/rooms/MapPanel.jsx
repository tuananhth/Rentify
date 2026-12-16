import { MapContainer, TileLayer, ZoomControl } from "react-leaflet";
import "leaflet/dist/leaflet.css";

const DEFAULT_CENTER = [16.0544, 108.2022]; // Đà Nẵng mặc định

const MapPanel = () => {
  return (
    <div className="relative isolate h-full w-full bg-rent-background">
      {/* Thanh thông tin nổi trên bản đồ */}
      <div className="pointer-events-none absolute left-3 right-3 top-3 z-[400] flex items-center justify-between gap-2">
        <div className="pointer-events-auto inline-flex items-center gap-2 rounded-md border border-rent-border bg-rent-surface/95 px-3 py-1.5 text-xs font-medium text-rent-text shadow-sm backdrop-blur-xs">
          <span className="size-2 rounded-full bg-rent-primary" />
          <span>Bản đồ khu vực</span>
        </div>
        <div className="pointer-events-auto rounded-md border border-rent-border bg-rent-surface/95 px-2.5 py-1.5 text-[11px] text-rent-text-secondary shadow-sm backdrop-blur-xs">
          0 vị trí phòng
        </div>
      </div>

      <MapContainer
        center={DEFAULT_CENTER}
        zoom={13}
        zoomControl={false}
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <ZoomControl position="bottomright" />
      </MapContainer>
    </div>
  );
};

export default MapPanel;