export const DEFAULT_MAP_CENTER = [16.0544, 108.2022]; // Đà Nẵng

export const DISTRICT_COORDS = [
  { keywords: ["hải châu", "hai chau"], coords: [16.0678, 108.2208] },
  { keywords: ["thanh khê", "thanh khe"], coords: [16.0649, 108.1839] },
  { keywords: ["sơn trà", "son tra"], coords: [16.0858, 108.2435] },
  { keywords: ["ngũ hành sơn", "ngu hanh son"], coords: [16.0176, 108.2508] },
  { keywords: ["liên chiểu", "lien chieu"], coords: [16.0745, 108.1498] },
  { keywords: ["cẩm lệ", "cam le"], coords: [16.0155, 108.1986] },
];

export const DISTRICT_QUERY_MAP = {
  "hai-chau": "Hải Châu",
  "thanh-khe": "Thanh Khê",
  "son-tra": "Sơn Trà",
  "ngu-hanh-son": "Ngũ Hành Sơn",
  "lien-chieu": "Liên Chiểu",
  "cam-le": "Cẩm Lệ",
};

export const ROOM_STATUS_MAP = {
  available: {
    label: "Còn trống",
    className: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  reserved: {
    label: "Đã đặt cọc",
    className: "border-amber-200 bg-amber-50 text-amber-700",
  },
  rented: {
    label: "Đã cho thuê",
    className: "border-slate-200 bg-slate-100 text-slate-600",
  },
  hidden: {
    label: "Đang ẩn",
    className: "border-red-200 bg-red-50 text-red-600",
  },
};

/**
 * Format price in VND for display (e.g. "3.5 triệu/tháng" or "850.000 đ/tháng").
 */
export const formatRoomPrice = (price) => {
  const num = Number(price);
  if (!Number.isFinite(num) || num < 0) return "Thỏa thuận";
  if (num >= 1_000_000) {
    const millions = (num / 1_000_000).toFixed(num % 1_000_000 === 0 ? 0 : 1);
    return `${millions.replace(/\.0$/, "")} triệu/tháng`;
  }
  return `${num.toLocaleString("vi-VN")} đ/tháng`;
};

/**
 * Compact price label for map markers (e.g. "3.5tr").
 */
export const formatShortPrice = (price) => {
  const num = Number(price);
  if (!Number.isFinite(num) || num < 0) return "Liên hệ";
  if (num >= 1_000_000) {
    const millions = (num / 1_000_000).toFixed(num % 1_000_000 === 0 ? 0 : 1);
    return `${millions.replace(/\.0$/, "")}tr`;
  }
  return `${Math.round(num / 1000)}k`;
};

/**
 * Resolve room coordinates from explicit lat/lng or deterministically from address + id.
 */
export const getRoomCoordinates = (room) => {
  if (!room) return DEFAULT_MAP_CENTER;
  if (Number.isFinite(Number(room.latitude)) && Number.isFinite(Number(room.longitude))) {
    return [Number(room.latitude), Number(room.longitude)];
  }
  if (Array.isArray(room.location?.coordinates) && room.location.coordinates.length === 2) {
    return [Number(room.location.coordinates[1]), Number(room.location.coordinates[0])];
  }

  const addr = (room.address || "").toLowerCase();
  const matched = DISTRICT_COORDS.find((d) =>
    d.keywords.some((kw) => addr.includes(kw))
  );
  const base = matched ? matched.coords : DEFAULT_MAP_CENTER;

  // Deterministic small offset from room._id so markers in the same district don't overlap identically
  const seedStr = String(room._id || room.title || "room");
  let hash = 0;
  for (let i = 0; i < seedStr.length; i += 1) {
    hash = (hash * 31 + seedStr.charCodeAt(i)) % 10000;
  }
  const latOffset = ((hash % 100) - 50) * 0.00022;
  const lngOffset = (((Math.floor(hash / 100)) % 100) - 50) * 0.00025;

  return [base[0] + latOffset, base[1] + lngOffset];
};
