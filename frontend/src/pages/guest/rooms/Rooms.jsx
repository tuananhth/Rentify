import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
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
  const [searchParams] = useSearchParams();
  const initialQuery = searchParams.get("search") || "";

  const [filters, setFilters] = useState({
    ...INITIAL_FILTERS,
    search: initialQuery,
  });
  const [debouncedSearch, setDebouncedSearch] = useState(initialQuery);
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
    <main className="min-h-[calc(100vh-110px)] bg-zinc-50/50">
      {/* Compact Page Header */}
      <section className="relative overflow-hidden border-b border-zinc-100 bg-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(0,82,204,0.12)_0%,rgba(255,255,255,0)_70%)]"
        />
        <div className="relative mx-auto flex max-w-7xl flex-col justify-between gap-3 px-4 py-8 sm:flex-row sm:items-end sm:px-6 lg:px-8">
          <div>
            <span className="inline-flex items-center rounded-full bg-rent-primary-light px-3 py-1 text-xs font-semibold text-rent-primary">
              Khám phá phòng trọ
            </span>
            <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-zinc-950 sm:text-3xl">
              Tìm phòng phù hợp cùng Rentify
            </h1>
            <p className="mt-1 text-sm text-zinc-500">
              Lọc theo khu vực, ngân sách, diện tích và xem trực tiếp vị trí trên bản đồ.
            </p>
          </div>
        </div>
      </section>

      {/* Main Content Container (max-w-7xl) */}
      <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(360px,1fr)]">
          {/* Left Column: Filter + Grid */}
          <div
            className={`flex min-w-0 flex-col gap-5 ${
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

          {/* Right Column: Sticky Map */}
          <aside
            className={`${
              showMobileMap ? "flex flex-col" : "hidden lg:block"
            } h-[calc(100vh-148px)] min-h-[480px] lg:sticky lg:top-[126px]`}
          >
            {showMobileMap && (
              <div className="mb-3 flex items-center justify-between rounded-2xl border border-zinc-200 bg-white px-4 py-2.5 lg:hidden">
                <span className="text-sm font-semibold text-zinc-950">
                  Bản đồ phòng trọ
                </span>
                <button
                  type="button"
                  onClick={() => setShowMobileMap(false)}
                  className="rounded-full bg-zinc-950 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-zinc-800"
                >
                  Quay lại danh sách
                </button>
              </div>
            )}
            <div className="h-full min-h-[440px] w-full flex-1 overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-[0_10px_35px_rgba(0,0,0,0.04)]">
              <MapPanel
                rooms={rooms}
                selectedRoomId={selectedRoomId}
                onSelectRoom={setSelectedRoomId}
              />
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
};

export default Rooms;
