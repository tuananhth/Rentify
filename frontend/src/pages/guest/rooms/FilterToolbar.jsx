import { ChevronDown, Map as MapIcon, RotateCcw, Search, X } from "lucide-react";

const FILTER_SELECTS = [
  {
    key: "district",
    label: "Chọn khu vực",
    options: [
      { value: "", label: "Tất cả khu vực" },
      { value: "hai-chau", label: "Hải Châu" },
      { value: "thanh-khe", label: "Thanh Khê" },
      { value: "son-tra", label: "Sơn Trà" },
      { value: "ngu-hanh-son", label: "Ngũ Hành Sơn" },
      { value: "lien-chieu", label: "Liên Chiểu" },
      { value: "cam-le", label: "Cẩm Lệ" },
    ],
  },
  {
    key: "priceRange",
    label: "Chọn khoảng giá",
    options: [
      { value: "", label: "Khoảng giá" },
      { value: "under-2", label: "Dưới 2 triệu" },
      { value: "2-4", label: "2 - 4 triệu" },
      { value: "4-6", label: "4 - 6 triệu" },
      { value: "over-6", label: "Trên 6 triệu" },
    ],
  },
  {
    key: "areaRange",
    label: "Chọn diện tích",
    options: [
      { value: "", label: "Diện tích" },
      { value: "under-20", label: "Dưới 20 m²" },
      { value: "20-30", label: "20 - 30 m²" },
      { value: "30-50", label: "30 - 50 m²" },
      { value: "over-50", label: "Trên 50 m²" },
    ],
  },
  {
    key: "sort",
    label: "Sắp xếp",
    options: [
      { value: "newest", label: "Mới nhất" },
      { value: "price-asc", label: "Giá thấp đến cao" },
      { value: "price-desc", label: "Giá cao đến thấp" },
      { value: "area-desc", label: "Diện tích lớn nhất" },
    ],
  },
];

const FilterToolbar = ({
  filters,
  onFilterChange,
  onReset,
  showMobileMap,
  onToggleMobileMap,
}) => {
  const hasActiveFilter =
    Boolean(filters.district) ||
    Boolean(filters.priceRange) ||
    Boolean(filters.areaRange) ||
    Boolean(filters.search) ||
    filters.sort !== "newest";

  return (
    <div className="rounded-3xl border border-zinc-200/80 bg-white p-4 shadow-[0_8px_28px_rgba(0,0,0,0.03)] sm:p-5">
      {/* Row 1: Filter selects */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {FILTER_SELECTS.map(({ key, label, options }) => (
          <div key={key} className="relative">
            <select
              aria-label={label}
              value={filters[key]}
              onChange={(e) => onFilterChange(key, e.target.value)}
              className="h-10 w-full cursor-pointer appearance-none rounded-xl border border-zinc-200 bg-zinc-50/70 pl-3 pr-8 text-xs font-medium text-zinc-800 outline-none transition hover:border-rent-primary focus:border-rent-primary focus:bg-white focus:ring-2 focus:ring-rent-primary/15 sm:text-sm"
            >
              {options.map((opt) => (
                <option key={opt.value || "default"} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 size-4 -translate-y-1/2 text-zinc-400" />
          </div>
        ))}
      </div>

      {/* Row 2: Search input + Reset + Mobile Map toggle */}
      <div className="mt-3 flex flex-wrap items-center gap-2 sm:flex-nowrap">
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => onFilterChange("search", e.target.value)}
            placeholder="Tìm theo tên đường, quận/huyện, từ khóa..."
            className="h-11 w-full rounded-full border border-zinc-200 bg-zinc-50/70 pl-10 pr-9 text-sm text-zinc-900 placeholder:text-zinc-400 outline-none transition focus:border-rent-primary focus:bg-white focus:ring-2 focus:ring-rent-primary/15"
          />
          {filters.search && (
            <button
              type="button"
              onClick={() => onFilterChange("search", "")}
              aria-label="Xóa từ khóa tìm kiếm"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700"
            >
              <X className="size-4" />
            </button>
          )}
        </div>

        {hasActiveFilter && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-4 text-xs font-semibold text-zinc-700 transition hover:border-rent-primary hover:text-rent-primary cursor-pointer"
          >
            <RotateCcw className="size-3.5" />
            Đặt lại
          </button>
        )}

        <button
          type="button"
          onClick={onToggleMobileMap}
          className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full bg-zinc-950 px-4 text-xs font-semibold text-white transition hover:bg-zinc-800 lg:hidden cursor-pointer"
        >
          <MapIcon className="size-4" />
          {showMobileMap ? "Danh sách" : "Bản đồ"}
        </button>
      </div>
    </div>
  );
};

export default FilterToolbar;
