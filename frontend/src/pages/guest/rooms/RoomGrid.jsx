import { useState } from "react";
import { Link } from "react-router-dom";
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
    <div className="flex flex-1 flex-col bg-rent-surface">
      <div className="flex items-center justify-between border-b border-rent-border px-4 py-2.5 text-xs text-rent-text-secondary sm:px-6">
        <span>
          Danh sách{" "}
          <strong className="font-semibold text-rent-text">Phòng trọ</strong>
        </span>
        <span className="rounded bg-rent-secondary px-2 py-0.5 font-medium text-rent-primary">
          {loading ? "Đang tải..." : `${rooms.length} phòng phù hợp`}
        </span>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2">
          {SKELETON_SLOTS.map((slot, index) => {
            const isLeftColumn = index % 2 === 0;
            const isTopRow = index < 2;

            return (
              <div
                key={slot}
                className={[
                  "flex animate-pulse flex-col gap-3 border-rent-border p-4 sm:p-6",
                  isTopRow ? "border-b" : "border-b md:border-b-0",
                  isLeftColumn ? "md:border-r" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                <div className="aspect-[16/10] w-full rounded-sm bg-slate-200/70" />
                <div className="flex items-center justify-between gap-2">
                  <div className="h-4 w-28 rounded bg-slate-200/80" />
                  <div className="h-4 w-14 rounded bg-slate-100" />
                </div>
                <div className="h-4 w-11/12 rounded bg-slate-200/90" />
                <div className="h-3.5 w-3/4 rounded bg-slate-100" />
              </div>
            );
          })}
        </div>
      ) : error ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 py-16 text-center">
          <p className="text-sm font-medium text-red-600">{error}</p>
          <button
            type="button"
            onClick={onReset}
            className="rounded-md border border-rent-border px-4 py-2 text-xs font-medium text-rent-text transition hover:border-rent-primary hover:text-rent-primary"
          >
            Thử lại
          </button>
        </div>
      ) : rooms.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 py-16 text-center">
          <div className="flex size-12 items-center justify-center rounded-full bg-rent-background text-rent-muted">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="size-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5Z" />
            </svg>
          </div>
          <p className="text-sm font-semibold text-rent-text">
            Không tìm thấy phòng trọ phù hợp
          </p>
          <p className="max-w-sm text-xs text-rent-text-secondary">
            Hãy thử thay đổi khoảng giá, khu vực hoặc xóa bớt từ khóa tìm kiếm.
          </p>
          <button
            type="button"
            onClick={onReset}
            className="rounded-md bg-rent-primary px-4 py-2 text-xs font-semibold text-white transition hover:bg-rent-primary-hover"
          >
            Đặt lại bộ lọc
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2">
            {paginatedRooms.map((room, index) => {
              const isLeftColumn = index % 2 === 0;
              const isLastRow =
                index >= paginatedRooms.length - (paginatedRooms.length % 2 === 0 ? 2 : 1);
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
                  className={[
                    "group flex cursor-pointer flex-col gap-3 border-rent-border p-4 transition sm:p-6",
                    !isLastRow ? "border-b" : "border-b md:border-b-0",
                    isLeftColumn ? "md:border-r" : "",
                    isSelected ? "bg-rent-secondary/35" : "hover:bg-rent-background/60",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                >
                  <Link
                    to={`/rooms/${room._id}`}
                    className="relative block aspect-[16/10] w-full overflow-hidden rounded-sm border border-rent-border bg-rent-background"
                  >
                    {coverImage ? (
                      <img
                        src={coverImage}
                        alt={room.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 text-rent-muted">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="size-8 text-slate-300"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth="1.5"
                        >
                          <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
                          <circle cx="9" cy="9" r="2" />
                          <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
                        </svg>
                        <span className="text-xs">Chưa có hình ảnh</span>
                      </div>
                    )}

                    <span
                      className={`absolute left-2.5 top-2.5 rounded border px-2 py-0.5 text-[11px] font-medium shadow-xs ${statusInfo.className}`}
                    >
                      {statusInfo.label}
                    </span>

                    {room.categoryId?.name && (
                      <span className="absolute bottom-2.5 left-2.5 rounded bg-slate-900/75 px-2 py-0.5 text-[11px] font-medium text-white backdrop-blur-xs">
                        {room.categoryId.name}
                      </span>
                    )}
                  </Link>

                  <div className="flex flex-1 flex-col gap-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-base font-bold text-rent-primary">
                        {formatRoomPrice(room.price)}
                      </span>
                      <span className="rounded bg-rent-background px-2 py-0.5 text-xs font-medium text-rent-text-secondary">
                        {room.area} m²
                      </span>
                    </div>

                    <Link
                      to={`/rooms/${room._id}`}
                      className="line-clamp-2 text-sm font-semibold text-rent-text transition group-hover:text-rent-primary"
                    >
                      {room.title}
                    </Link>

                    <div className="flex items-start gap-1.5 text-xs text-rent-text-secondary">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="mt-0.5 size-3.5 shrink-0 text-rent-muted"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                        <circle cx="12" cy="10" r="3" />
                      </svg>
                      <span className="line-clamp-1">{room.address}</span>
                    </div>

                    <div className="mt-auto flex items-center justify-between gap-2 pt-2">
                      <div className="flex flex-wrap gap-1.5">
                        {utilities.map((item) => (
                          <span
                            key={item}
                            className="rounded bg-rent-background px-2 py-0.5 text-[11px] text-rent-text-secondary"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                      <Link
                        to={`/rooms/${room._id}`}
                        className="shrink-0 text-xs font-semibold text-rent-primary hover:underline"
                      >
                        Chi tiết &rarr;
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {totalPages > 1 && (
            <div className="mt-auto flex items-center justify-between border-t border-rent-border px-4 py-3 sm:px-6">
              <span className="text-xs text-rent-text-secondary">
                Trang {safePage} / {totalPages}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() =>
                    setPageState({
                      page: Math.max(1, safePage - 1),
                      count: rooms.length,
                    })
                  }
                  className="rounded border border-rent-border px-3 py-1 text-xs font-medium text-rent-text transition hover:border-rent-primary hover:text-rent-primary disabled:cursor-not-allowed disabled:opacity-40"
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
                  className="rounded border border-rent-border px-3 py-1 text-xs font-medium text-rent-text transition hover:border-rent-primary hover:text-rent-primary disabled:cursor-not-allowed disabled:opacity-40"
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