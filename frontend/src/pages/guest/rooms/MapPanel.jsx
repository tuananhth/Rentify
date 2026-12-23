import { useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import L from "leaflet";
import { MapContainer, Marker, Popup, TileLayer, ZoomControl, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import {
  DEFAULT_MAP_CENTER,
  formatRoomPrice,
  formatShortPrice,
  getRoomCoordinates,
} from "../../../utils/room";

const createPriceIcon = (priceText, isSelected) =>
  L.divIcon({
    className: "rent-price-marker",
    html: `<div style="
      display:inline-flex;
      align-items:center;
      justify-content:center;
      padding:4px 9px;
      border-radius:9999px;
      font-size:11px;
      font-weight:700;
      white-space:nowrap;
      box-shadow:0 2px 6px rgba(15,23,42,0.22);
      border:1.5px solid ${isSelected ? "#ffffff" : "#e2e8f0"};
      background:${isSelected ? "#0f766e" : "#ffffff"};
      color:${isSelected ? "#ffffff" : "#0f172a"};
      transform:${isSelected ? "scale(1.08)" : "scale(1)"};
      transition:all 0.15s ease;
    ">${priceText}</div>`,
    iconSize: [60, 26],
    iconAnchor: [30, 13],
  });

const MapFocusController = ({ selectedRoom, roomMarkers }) => {
  const map = useMap();

  useEffect(() => {
    if (selectedRoom) {
      map.panTo(selectedRoom.coords, { animate: true });
    } else if (roomMarkers.length > 0) {
      map.setView(roomMarkers[0].coords, 13);
    }
  }, [selectedRoom, roomMarkers, map]);

  return null;
};

const MapPanel = ({ rooms = [], selectedRoomId = null, onSelectRoom }) => {
  const roomMarkers = useMemo(
    () =>
      rooms.map((room) => ({
        room,
        coords: getRoomCoordinates(room),
      })),
    [rooms]
  );

  const selectedMarker = useMemo(
    () => roomMarkers.find((item) => item.room._id === selectedRoomId) || null,
    [roomMarkers, selectedRoomId]
  );

  return (
    <div className="relative isolate h-full w-full bg-rent-background">
      {/* Thanh thông tin nổi trên bản đồ */}
      <div className="pointer-events-none absolute left-3 right-3 top-3 z-[400] flex items-center justify-between gap-2">
        <div className="pointer-events-auto inline-flex items-center gap-2 rounded-md border border-rent-border bg-rent-surface/95 px-3 py-1.5 text-xs font-medium text-rent-text shadow-sm backdrop-blur-xs">
          <span className="size-2 rounded-full bg-rent-primary" />
          <span>Bản đồ khu vực</span>
        </div>
        <div className="pointer-events-auto rounded-md border border-rent-border bg-rent-surface/95 px-2.5 py-1.5 text-[11px] font-medium text-rent-text-secondary shadow-sm backdrop-blur-xs">
          {rooms.length} vị trí phòng
        </div>
      </div>

      <MapContainer
        center={DEFAULT_MAP_CENTER}
        zoom={13}
        zoomControl={false}
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://tile.openstreetmap.de/{z}/{x}/{y}.png"
        />
        <ZoomControl position="bottomright" />
        <MapFocusController
          selectedRoom={selectedMarker}
          roomMarkers={roomMarkers}
        />

        {roomMarkers.map(({ room, coords }) => {
          const isSelected = room._id === selectedRoomId;
          return (
            <Marker
              key={room._id}
              position={coords}
              icon={createPriceIcon(formatShortPrice(room.price), isSelected)}
              eventHandlers={{
                click: () => onSelectRoom?.(room._id),
              }}
            >
              <Popup minWidth={210} maxWidth={250}>
                <div className="flex flex-col gap-2 py-0.5">
                  {room.images?.[0] && (
                    <img
                      src={room.images[0]}
                      alt={room.title}
                      className="h-24 w-full rounded object-cover"
                    />
                  )}
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-teal-700">
                      {formatRoomPrice(room.price)}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      {room.area} m²
                    </span>
                  </div>
                  <p className="line-clamp-2 text-xs font-semibold text-slate-900">
                    {room.title}
                  </p>
                  <p className="line-clamp-1 text-[11px] text-slate-500">
                    {room.address}
                  </p>
                  <Link
                    to={`/rooms/${room._id}`}
                    className="inline-block rounded bg-teal-700 px-2.5 py-1 text-center text-[11px] font-semibold text-white hover:bg-teal-800"
                  >
                    Xem chi tiết
                  </Link>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
};

export default MapPanel;