import { useContext, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, Home, LogOut, Menu, User } from "lucide-react";
import { InfoContext } from "../../contexts/InfoContext";

const ROLE_LABELS = {
  admin: "Quản trị viên",
  host: "Chủ phòng (Host)",
  user: "Thành viên",
};

const Header = ({ onToggleSidebar, onOpenMobile }) => {
  const { info } = useContext(InfoContext) || {};
  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef(null);

  const displayName =
    info?.fullName || info?.name || info?.email?.split("@")[0] || "Người dùng";
  const nameParts = displayName.trim().split(/\s+/).filter(Boolean);
  const initials =
    nameParts.length >= 2
      ? `${nameParts[0][0]}${nameParts[nameParts.length - 1][0]}`.toUpperCase()
      : displayName.slice(0, 2).toUpperCase();
  const roleLabel = ROLE_LABELS[info?.role] || "Thành viên";

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-30 flex h-[64px] shrink-0 items-center justify-between border-b border-zinc-100 bg-white/95 px-4 backdrop-blur-sm sm:px-6 lg:px-8">
      {/* Left: Toggle Sidebar */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobile}
          aria-label="Mở menu"
          className="flex size-9 cursor-pointer items-center justify-center rounded-lg border border-zinc-200/90 bg-white text-zinc-600 transition hover:bg-zinc-50 hover:text-zinc-950 lg:hidden"
        >
          <Menu className="size-4" />
        </button>

        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label="Thu gọn menu"
          className="hidden size-9 cursor-pointer items-center justify-center rounded-lg border border-zinc-200/90 bg-white text-zinc-600 transition hover:bg-zinc-50 hover:text-zinc-950 lg:flex"
        >
          <Menu className="size-4" />
        </button>
      </div>

      {/* Right: User Dropdown */}
      <div className="relative" ref={dropdownRef}>
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="flex cursor-pointer items-center gap-2.5 rounded-xl px-2 py-1.5 transition hover:bg-zinc-50"
        >
          {info?.avatar ? (
            <img
              src={info.avatar}
              alt={displayName}
              className="size-9 shrink-0 rounded-full object-cover"
            />
          ) : (
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-rent-primary text-[13px] font-bold text-white">
              {initials}
            </span>
          )}

          <div className="hidden text-left sm:block">
            <p className="max-w-[140px] truncate text-[13px] font-semibold leading-tight text-zinc-900">
              {displayName}
            </p>
            <p className="mt-0.5 text-[11px] leading-tight text-zinc-400">
              {roleLabel}
            </p>
          </div>

          <ChevronDown
            className={`size-4 text-zinc-400 transition-transform ${
              menuOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        {menuOpen && (
          <div className="absolute right-0 mt-2 w-52 overflow-hidden rounded-2xl border border-zinc-100 bg-white p-1.5 shadow-[0_12px_36px_rgba(0,0,0,0.08)]">
            <div className="border-b border-zinc-100 px-3 py-2 sm:hidden">
              <p className="truncate text-[13px] font-semibold text-zinc-900">
                {displayName}
              </p>
              <p className="truncate text-[11px] text-zinc-400">{roleLabel}</p>
            </div>
            <div className="py-1">
              <Link
                to="/profile"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] text-zinc-700 transition hover:bg-zinc-50 hover:text-zinc-950"
              >
                <User className="size-4 text-zinc-400" />
                Hồ sơ cá nhân
              </Link>
              <Link
                to="/"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] text-zinc-700 transition hover:bg-zinc-50 hover:text-zinc-950"
              >
                <Home className="size-4 text-zinc-400" />
                Trang chủ
              </Link>
            </div>
            <div className="border-t border-zinc-100 pt-1">
              <Link
                to="/logout"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-medium text-red-600 transition hover:bg-red-50"
              >
                <LogOut className="size-4" />
                Đăng xuất
              </Link>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
