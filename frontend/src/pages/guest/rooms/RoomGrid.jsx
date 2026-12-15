const FRAME_SLOTS = [1, 2, 3, 4];

const RoomGrid = () => {
  return (
    <div className="flex-1 bg-rent-surface">
      <div className="flex items-center justify-between border-b border-rent-border px-4 py-2.5 text-xs text-rent-text-secondary sm:px-6">
        <span>
          Danh sách <strong className="font-semibold text-rent-text">Phòng trọ</strong>
        </span>
        <span className="rounded bg-rent-secondary px-2 py-0.5 font-medium text-rent-primary">
          Khung hiển thị (chưa có dữ liệu)
        </span>
      </div>

      {/* Bố cục chia 4: trên 2, dưới 2, không card - ngăn cách bằng đường kẻ chữ thập */}
      <div className="grid grid-cols-1 md:grid-cols-2">
        {FRAME_SLOTS.map((slot, index) => {
          const isLeftColumn = index % 2 === 0;
          const isTopRow = index < 2;

          return (
            <div
              key={slot}
              className={[
                "flex flex-col gap-3 p-4 sm:p-6",
                "border-rent-border",
                isTopRow ? "border-b" : "border-b md:border-b-0",
                isLeftColumn ? "md:border-r" : "",
                index === FRAME_SLOTS.length - 1 ? "border-b-0" : "",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              {/* Khung ảnh phòng */}
              <div className="relative flex aspect-[16/10] w-full flex-col items-center justify-center gap-2 rounded-sm border border-dashed border-rent-border bg-rent-background text-rent-muted">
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
                <span className="text-xs font-medium text-rent-muted">
                  Ảnh phòng #{slot}
                </span>
              </div>

              {/* Khung thông tin phòng */}
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="h-4 w-28 rounded bg-slate-200/80" title="Giá thuê" />
                  <div className="h-4 w-14 rounded bg-slate-100" title="Diện tích" />
                </div>

                <div className="space-y-1.5">
                  <div className="h-4 w-11/12 rounded bg-slate-200/90" title="Tiêu đề phòng" />
                  <div className="h-4 w-2/3 rounded bg-slate-200/70" />
                </div>

                <div className="mt-1 flex items-center gap-2">
                  <span className="size-3.5 shrink-0 rounded-full bg-slate-200" />
                  <div className="h-3.5 w-3/4 rounded bg-slate-100" title="Địa chỉ" />
                </div>

                <div className="mt-1 flex items-center justify-between pt-1">
                  <div className="flex gap-1.5">
                    <span className="h-5 w-14 rounded bg-rent-background" />
                    <span className="h-5 w-16 rounded bg-rent-background" />
                  </div>
                  <span className="text-xs font-medium text-rent-muted">
                    Chi tiết &rarr;
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default RoomGrid;