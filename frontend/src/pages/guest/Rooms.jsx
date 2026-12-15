import { useState } from "react";
import FilterToolbar from "./rooms/FilterToolbar";
import RoomGrid from "./rooms/RoomGrid";
import MapPanel from "./rooms/MapPanel";

const INITIAL_FILTERS = {
  district: "",
  priceRange: "",
  areaRange: "",
  sort: "newest",
  search: "",
};

const Rooms = () => {
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [showMobileMap, setShowMobileMap] = useState(false);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleReset = () => {
    setFilters(INITIAL_FILTERS);
  };

  return (
    <section className="w-full border-b border-rent-border bg-rent-surface">
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.45fr)_minmax(360px,1fr)]">
        {/* Cột trái: Bộ lọc + Tìm kiếm + Lưới 2x2 hiển thị phòng */}
        <div
          className={`flex min-w-0 flex-col border-rent-border lg:border-r ${
            showMobileMap ? "hidden lg:flex" : "flex"
          }`}
        >
          <FilterToolbar
            filters={filters}
            onFilterChange={handleFilterChange}
            onReset={handleReset}
            showMobileMap={showMobileMap}
            onToggleMobileMap={() => setShowMobileMap((prev) => !prev)}
          />
          <RoomGrid />
        </div>

        {/* Cột phải: Bản đồ */}
        <aside
          className={`${
            showMobileMap ? "flex flex-col" : "hidden lg:block"
          } h-[calc(100vh-57px)] lg:sticky lg:top-[57px]`}
        >
          {showMobileMap && (
            <div className="flex items-center justify-between border-b border-rent-border bg-rent-surface px-4 py-2.5 lg:hidden">
              <span className="text-sm font-semibold text-rent-text">
                Bản đồ phòng trọ
              </span>
              <button
                type="button"
                onClick={() => setShowMobileMap(false)}
                className="rounded-md border border-rent-border px-3 py-1 text-xs font-medium text-rent-text hover:border-rent-primary hover:text-rent-primary"
              >
                Quay lại danh sách
              </button>
            </div>
          )}
          <div className="h-full min-h-[420px] w-full flex-1">
            <MapPanel />
          </div>
        </aside>
      </div>
    </section>
  );
};

export default Rooms