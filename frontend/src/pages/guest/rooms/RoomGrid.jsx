import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Home as HomeIcon, ImageOff, MapPin } from "lucide-react";
import { formatRoomPrice, ROOM_STATUS_MAP } from "../../../utils/room";

const PAGE_SIZE = 6;
const SKELETON_SLOTS = [1, 2, 3, 4];

const RoomGrid = ({
  rooms = [],
  loading = false,
  error = "",
  selectedRoomId = null,
  onSelectRoom,
  onReset,
}) => {
  const [pageState, setPageState] = useState({ page: 1, count: rooms.length });

  const totalPages = Math.max(1, Math.ceil(rooms.length / PAGE_SIZE));
  const activePage = pageState.count === rooms.length ? pageState.page : 1;
  const safePage = Math.min(activePage, totalPages);

  const paginatedRooms = rooms.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  return (
    <div className="flex flex-1 flex-col">
      {loading ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {SKELETON_SLOTS.map((slot) => (
            <div
              key={slot}
              className="flex animate-pulse flex-col gap-3 rounded-3xl border border-zinc-100 bg-white p-4"
            >
              <div className="aspect-[16/10] w-full rounded-2xl bg-zinc-200/70" />
              <div className="flex items-center justify-between gap-2">
                <div className="h-5 w-28 rounded-full bg-zinc-200/80" />
                <div className="h-5 w-14 rounded-full bg-zinc-100" />
              </div>
              <div className="h-4 w-11/12 rounded bg-zinc-200/80" />
              <div className="h-3.5 w-3/4 rounded bg-zinc-100" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 rounded-3xl border border-zinc-100 bg-white px-6 py-16 text-center">
          <p className="text-sm font-medium text-red-600">{error}</p>
          <button
            type="button"
            onClick={onReset}
            className="rounded-full border border-zinc-200 px-5 py-2 text-xs font-semibold text-zinc-800 transition hover:border-rent-primary hover:text-rent-primary cursor-pointer"
          >
            Thử lại
          </button>
        </div>
      ) : rooms.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 rounded-3xl border border-zinc-100 bg-white px-6 py-16 text-center">
          <div className="flex size-14 items-center justify-center rounded-2xl bg-rent-primary-light text-rent-primary">
            <HomeIcon className="size-6" />
          </div>
          <p className="text-base font-bold text-zinc-950">
            Không tìm thấy phòng trọ phù hợp
          </p>
          <p className="max-w-sm text-sm text-zinc-500">
            Hãy thử thay đổi khoảng giá, khu vực hoặc xóa bớt từ khóa tìm kiếm.
          </p>
          <button
            type="button"
            onClick={onReset}
            className="mt-1 rounded-full bg-rent-primary px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-rent-primary-hover cursor-pointer"
          >
            Đặt lại bộ lọc
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {paginatedRooms.map((room) => {
              const isSelected = selectedRoomId === room._id;
              const coverImage = room.images?.[0];
              const statusInfo =
                ROOM_STATUS_MAP[room.status] || ROOM_STATUS_MAP.available;
              const utilities = Array.isArray(room.utilities)
                ? room.utilities.slice(0, 2)
                : [];

              return (
                <article
                  key={room._id}
                  onMouseEnter={() => onSelectRoom?.(room._id)}
                  onClick={() => onSelectRoom?.(room._id)}
                  className={`group flex cursor-pointer flex-col gap-3 rounded-3xl border bg-white p-3.5 transition ${
                    isSelected
                      ? "border-rent-primary shadow-[0_14px_38px_rgba(0,69,168,0.12)]"
                      : "border-zinc-200/80 shadow-[0_6px_22px_rgba(0,0,0,0.03)] hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-[0_14px_36px_rgba(0,0,0,0.06)]"
                  }`}
                >
                  <Link
                    to={`/rooms/${room._id}`}
                    className="relative block aspect-[16/10] w-full overflow-hidden rounded-2xl bg-zinc-100"
                  >
                    {coverImage ? (
                      <img
                        src={coverImage}
                        alt={room.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 text-zinc-400">
                        <ImageOff className="size-7 text-zinc-300" />
                        <span className="text-xs">Chưa có hình ảnh</span>
                      </div>
                    )}

                    <span
                      className={`absolute left-3 top-3 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold shadow-2xs backdrop-blur-xs ${statusInfo.className}`}
                    >
                      {statusInfo.label}
                    </span>

                    {room.categoryId?.name && (
                      <span className="absolute bottom-3 left-3 rounded-full bg-zinc-950/75 px-2.5 py-0.5 text-[11px] font-medium text-white backdrop-blur-xs">
                        {room.categoryId.name}
                      </span>
                    )}
                  </Link>

                  <div className="flex flex-1 flex-col gap-2 px-1 pb-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-base font-extrabold text-rent-primary">
                        {formatRoomPrice(room.price)}
                      </span>
                      <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-semibold text-zinc-600">
                        {room.area} m²
                      </span>
                    </div>

                    <Link
                      to={`/rooms/${room._id}`}
                      className="line-clamp-2 text-sm font-bold leading-snug text-zinc-950 transition group-hover:text-rent-primary"
                    >
                      {room.title}
                    </Link>

                    <div className="flex items-start gap-1.5 text-xs text-zinc-500">
                      <MapPin className="mt-0.5 size-3.5 shrink-0 text-zinc-400" />
                      <span className="line-clamp-1">{room.address}</span>
                    </div>

                    <div className="mt-auto flex items-center justify-between gap-2 border-t border-zinc-100 pt-2.5">
                      <div className="flex flex-wrap gap-1.5">
                        {utilities.map((item) => (
                          <span
                            key={item}
                            className="rounded-full bg-rent-primary-light/70 px-2.5 py-0.5 text-[11px] font-medium text-rent-primary"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                      <Link
                        to={`/rooms/${room._id}`}
                        className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-zinc-950 transition hover:text-rent-primary"
                      >
                        Chi tiết
                        <ArrowRight className="size-3.5" />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {totalPages > 1 && (
            <div className="mt-6 flex items-center justify-between rounded-2xl border border-zinc-200/80 bg-white px-5 py-3 shadow-2xs">
              <span className="text-xs font-medium text-zinc-500">
                Trang <strong className="text-zinc-950">{safePage}</strong> / {totalPages}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() =>
                    setPageState({
                      page: Math.max(1, safePage - 1),
                      count: rooms.length,
                    })
                  }
                  className="rounded-full border border-zinc-200 px-4 py-1.5 text-xs font-semibold text-zinc-700 transition hover:border-rent-primary hover:text-rent-primary disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                >
                  Trước
                </button>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() =>
                    setPageState({
                      page: Math.min(totalPages, safePage + 1),
                      count: rooms.length,
                    })
                  }
                  className="rounded-full bg-zinc-950 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                >
                  Sau
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default RoomGrid;
