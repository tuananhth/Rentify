import { useEffect, useState } from "react";
import FilterToolbar from "./FilterToolbar";
import RoomGrid from "./RoomGrid";
import MapPanel from "./MapPanel";
import { getRoomsApi } from "../../../apis/roomApi";
import { DISTRICT_QUERY_MAP } from "../../../utils/room";

const INITIAL_FILTERS = {
  district: "",
  priceRange: "",
  areaRange: "",
  sort: "newest",
  search: "",
};

const PRICE_RANGES = {
  "under-2": { maxPrice: 2000000 },
  "2-4": { minPrice: 2000000, maxPrice: 4000000 },
  "4-6": { minPrice: 4000000, maxPrice: 6000000 },
  "over-6": { minPrice: 6000000 },
};

const AREA_RANGES = {
  "under-20": { maxArea: 20 },
  "20-30": { minArea: 20, maxArea: 30 },
  "30-50": { minArea: 30, maxArea: 50 },
  "over-50": { minArea: 50 },
};

const Rooms = () => {
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [showMobileMap, setShowMobileMap] = useState(false);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedRoomId, setSelectedRoomId] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const trimmed = filters.search.trim();
    if (trimmed === debouncedSearch) return;

    const timer = setTimeout(() => {
      setLoading(true);
      setError("");
      setDebouncedSearch(trimmed);
    }, 300);
    return () => clearTimeout(timer);
  }, [filters.search, debouncedSearch]);

  useEffect(() => {
    let active = true;

    const params = {
      address: DISTRICT_QUERY_MAP[filters.district] || "",
      search: debouncedSearch,
      sort: filters.sort,
      ...(PRICE_RANGES[filters.priceRange] || {}),
      ...(AREA_RANGES[filters.areaRange] || {}),
    };

    getRoomsApi(params)
      .then((res) => {
        if (!active) return;
        if (res?.success) {
          setRooms(Array.isArray(res.data) ? res.data : []);
        } else {
          setError(res?.message || "Không thể tải danh sách phòng trọ");
          setRooms([]);
        }
      })
      .catch((err) => {
        if (!active) return;
        setError(err?.message || "Không thể tải danh sách phòng trọ");
        setRooms([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [
    filters.district,
    filters.priceRange,
    filters.areaRange,
    filters.sort,
    debouncedSearch,
    reloadKey,
  ]);

  const handleFilterChange = (key, value) => {
    if (key !== "search") {
      setLoading(true);
      setError("");
    }
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleReset = () => {
    setLoading(true);
    setError("");
    setFilters(INITIAL_FILTERS);
    setDebouncedSearch("");
    setSelectedRoomId(null);
    setReloadKey((k) => k + 1);
  };

  return (
    <section className="w-full border-b border-rent-border bg-rent-surface">
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.45fr)_minmax(360px,1fr)]">
        {/* Cột trái: Bộ lọc + Tìm kiếm + Lưới hiển thị phòng */}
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
          <RoomGrid
            rooms={rooms}
            loading={loading}
            error={error}
            selectedRoomId={selectedRoomId}
            onSelectRoom={setSelectedRoomId}
            onReset={handleReset}
          />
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
            <MapPanel
              rooms={rooms}
              selectedRoomId={selectedRoomId}
              onSelectRoom={setSelectedRoomId}
            />
          </div>
        </aside>
      </div>
    </section>
  );
};

export default Rooms;