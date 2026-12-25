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
      padding:5px 10px;
      border-radius:9999px;
      font-size:11px;
      font-weight:700;
      white-space:nowrap;
      box-shadow:0 4px 12px rgba(0,69,168,0.18);
      border:1.5px solid ${isSelected ? "#ffffff" : "#dbeafe"};
      background:${isSelected ? "#0045a8" : "#ffffff"};
      color:${isSelected ? "#ffffff" : "#0f172a"};
      transform:${isSelected ? "scale(1.1)" : "scale(1)"};
      transition:all 0.15s ease;
    ">${priceText}</div>`,
    iconSize: [64, 28],
    iconAnchor: [32, 14],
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
    <div className="relative isolate h-full w-full bg-zinc-50">
      <style>{`
        .leaflet-popup-content-wrapper {
          border-radius: 16px;
          padding: 0;
          overflow: hidden;
          box-shadow: 0 14px 36px rgba(15, 23, 42, 0.16);
        }
        .leaflet-popup-content {
          margin: 10px;
          line-height: 1.35;
        }
        .leaflet-popup-content p {
          margin: 0;
        }
        .leaflet-container a.rent-popup-cta {
          color: #ffffff;
          text-decoration: none;
        }
        .leaflet-container a.rent-popup-cta:hover {
          color: #ffffff;
          background-color: #0052cc;
        }
        .leaflet-container a.leaflet-popup-close-button {
          top: 14px;
          right: 14px;
          width: 22px;
          height: 22px;
          line-height: 20px;
          border-radius: 9999px;
          background: rgba(255, 255, 255, 0.92);
          color: #334155;
          font-size: 16px;
          box-shadow: 0 2px 6px rgba(15, 23, 42, 0.18);
        }
        .leaflet-container a.leaflet-popup-close-button:hover {
          color: #0f172a;
          background: #ffffff;
        }
      `}</style>

      {/* Floating map header */}
      <div className="pointer-events-none absolute left-3 right-3 top-3 z-[400] flex items-center justify-between gap-2">
        <div className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white/95 px-3.5 py-1.5 text-xs font-semibold text-zinc-900 shadow-sm backdrop-blur-xs">
          <span className="size-2 rounded-full bg-rent-primary" />
          <span>Bản đồ khu vực</span>
        </div>
        <div className="pointer-events-auto rounded-full border border-zinc-200 bg-white/95 px-3 py-1.5 text-[11px] font-semibold text-zinc-600 shadow-sm backdrop-blur-xs">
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
              <Popup minWidth={210} maxWidth={230}>
                <div className="flex flex-col gap-1.5">
                  {room.images?.[0] && (
                    <img
                      src={room.images[0]}
                      alt={room.title}
                      className="h-[115px] w-full rounded-xl object-cover"
                    />
                  )}
                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    <span className="text-[13px] font-extrabold text-[#0045a8]">
                      {formatRoomPrice(room.price)}
                    </span>
                    <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-semibold text-zinc-600">
                      {room.area} m²
                    </span>
                  </div>
                  <div className="line-clamp-1 text-[13px] font-bold text-zinc-950">
                    {room.title}
                  </div>
                  <div className="line-clamp-1 text-[11px] text-zinc-500">
                    {room.address}
                  </div>
                  <Link
                    to={`/rooms/${room._id}`}
                    className="rent-popup-cta mt-1 inline-flex w-full items-center justify-center rounded-full bg-[#0045a8] px-3 py-1.5 text-center text-[11px] font-semibold transition"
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
