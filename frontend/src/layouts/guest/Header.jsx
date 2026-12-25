import { useContext, useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  Building2,
  ChevronDown,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  User,
  X,
  CalendarCheck,
} from "lucide-react";
import { InfoContext } from "../../contexts/InfoContext";

const navItems = [
  { label: "Trang chủ", to: "/" },
  { label: "Tìm phòng", to: "/rooms" },
  { label: "Phí dịch vụ", to: "/pricing" },
  { label: "Hỗ trợ", to: "/contact" },
];

const Header = () => {
  const { info } = useContext(InfoContext) || {};
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const dropdownRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  const isLoggedIn = Boolean(info?._id);
  const displayName = info?.fullName || info?.name || info?.email?.split("@")[0] || "Tài khoản";
  const nameParts = displayName.trim().split(/\s+/).filter(Boolean);
  const initials =
    nameParts.length >= 2
      ? `${nameParts[0][0]}${nameParts[nameParts.length - 1][0]}`.toUpperCase()
      : displayName.slice(0, 2).toUpperCase();
  const isAdmin = info?.role === "admin";
  const isHost = info?.role === "host";

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 16);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setMenuOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileOpen]);

  const handleHashNav = (e) => {
    e.preventDefault();
    setMobileOpen(false);
    if (location.pathname !== "/") {
      navigate("/");
      setTimeout(() => {
        const el = document.getElementById("huong-dan");
        if (el) el.scrollIntoView({ behavior: "smooth" });
      }, 120);
      return;
    }
    const el = document.getElementById("huong-dan");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <>
      <header className="sticky top-0 z-50 w-full">
      <div
        className={`w-full transition-all duration-300 ${
          isScrolled ? "bg-white/95 backdrop-blur-md" : "bg-white/85 backdrop-blur-md"
        }`}
      >
        <div
          className={`mx-auto flex max-w-7xl items-center justify-between px-4 transition-all duration-300 sm:px-6 lg:px-8 ${
            isScrolled ? "h-[74px]" : "h-[88px]"
          }`}
        >
          {/* Brand & Left Nav */}
          <div className="flex items-center gap-10 md:gap-12 lg:gap-16">
            <Link to="/" className="group flex shrink-0 items-center">
              <span className="text-[28px] font-bold tracking-tight text-zinc-950 transition group-hover:opacity-80">
                Rentify
              </span>
            </Link>

            <nav className="hidden items-center gap-1 md:flex lg:gap-2">
              {navItems.map((item) =>
                item.isHash ? (
                  <a
                    key={item.label}
                    href={item.to}
                    onClick={handleHashNav}
                    className="rounded-full border border-transparent px-4 py-2 text-[16px] font-medium text-zinc-800 transition-colors hover:border-zinc-200/70 hover:bg-zinc-100/60"
                  >
                    {item.label}
                  </a>
                ) : (
                  <NavLink
                    key={item.label}
                    to={item.to}
                    end={item.to === "/"}
                    className="rounded-full border border-transparent px-4 py-2 text-[16px] font-medium text-zinc-800 transition-colors hover:border-zinc-200/70 hover:bg-zinc-100/60"
                  >
                    {item.label}
                  </NavLink>
                )
              )}
            </nav>
          </div>

          {/* Desktop Right Actions */}
          <div className="hidden items-center gap-2.5 md:flex">
            {isLoggedIn ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setMenuOpen((prev) => !prev)}
                  className="flex cursor-pointer items-center gap-3 rounded-xl px-2 py-1.5 transition hover:bg-zinc-100/70"
                >
                  {info?.avatar ? (
                    <img
                      src={info.avatar}
                      alt={displayName}
                      className="size-10 shrink-0 rounded-full object-cover"
                    />
                  ) : (
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-rent-primary text-[15px] font-bold text-white">
                      {initials}
                    </span>
                  )}
                  <span className="max-w-[130px] truncate text-[15px] font-semibold leading-tight text-[#1e293b]">
                    {displayName}
                  </span>
                  <ChevronDown
                    className={`ml-0.5 size-4 shrink-0 text-zinc-700 transition-transform ${
                      menuOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {menuOpen && (
                  <div className="absolute right-0 mt-2.5 w-56 overflow-hidden rounded-2xl border border-zinc-100 bg-white/95 p-1.5 shadow-[0_16px_40px_rgba(0,0,0,0.1)] backdrop-blur-xl">
                    <div className="border-b border-zinc-100 px-3 py-2.5">
                      <p className="truncate text-sm font-semibold text-zinc-950">{displayName}</p>
                      <p className="truncate text-xs text-zinc-500">{info?.email}</p>
                    </div>
                    <div className="py-1">
                      <Link
                        to="/dashboard"
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-zinc-700 transition hover:bg-zinc-50 hover:text-zinc-950"
                      >
                        <LayoutDashboard className="size-4 text-zinc-500" />
                        Bảng điều khiển
                      </Link>
                      <Link
                        to="/profile"
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-zinc-700 transition hover:bg-zinc-50 hover:text-zinc-950"
                      >
                        <User className="size-4 text-zinc-500" />
                        Hồ sơ cá nhân
                      </Link>
                      <Link
                        to="/favorites"
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-zinc-700 transition hover:bg-zinc-50 hover:text-zinc-950"
                      >
                        <Heart className="size-4 text-zinc-500" />
                        Phòng yêu thích
                      </Link>
                      <Link
                        to="/bookings"
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-zinc-700 transition hover:bg-zinc-50 hover:text-zinc-950"
                      >
                        <CalendarCheck className="size-4 text-zinc-500" />
                        Lịch xem phòng
                      </Link>
                      {isHost && (
                        <Link
                          to="/host/rooms"
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-zinc-700 transition hover:bg-zinc-50 hover:text-zinc-950"
                        >
                          <Building2 className="size-4 text-zinc-500" />
                          Phòng của tôi
                        </Link>
                      )}
                      {isAdmin && (
                        <Link
                          to="/admin/dashboard"
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-zinc-700 transition hover:bg-zinc-50 hover:text-zinc-950"
                        >
                          <ShieldCheck className="size-4 text-zinc-500" />
                          Quản trị hệ thống
                        </Link>
                      )}
                    </div>
                    <div className="border-t border-zinc-100 pt-1">
                      <Link
                        to="/logout"
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50"
                      >
                        <LogOut className="size-4" />
                        Đăng xuất
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-full bg-[#141414] px-7 py-3 text-[15px] font-medium text-white transition hover:bg-zinc-800"
                >
                  Đăng nhập
                </Link>
                <Link
                  to="/register"
                  className="rounded-full bg-[#141414] px-7 py-3 text-[15px] font-medium text-white transition hover:bg-zinc-800"
                >
                  Đăng ký
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Mở menu điều hướng"
            className="inline-flex size-10 cursor-pointer items-center justify-center rounded-full border border-zinc-200/80 bg-white/80 text-zinc-800 transition hover:bg-zinc-50 md:hidden"
          >
            {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>
    </header>

      {/* Mobile Full-Screen Overlay Menu */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[60] flex flex-col overflow-y-auto bg-rent-primary px-10 pb-12 pt-6 md:hidden">
          {/* Top-right Close Button */}
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Đóng menu điều hướng"
              className="inline-flex size-12 cursor-pointer items-center justify-center rounded-full bg-white text-zinc-950 shadow-md transition hover:scale-105 hover:bg-zinc-100"
            >
              <X className="size-5" />
            </button>
          </div>

          <div className="mt-16 flex flex-col">
            {/* Auth / User Actions */}
            {isLoggedIn ? (
              <div className="flex flex-col gap-3">
                <Link
                  to="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="flex w-full items-center justify-center rounded-full bg-[#141414] px-7 py-4 text-[16px] font-semibold text-white transition hover:bg-zinc-800"
                >
                  Bảng điều khiển
                </Link>
                <Link
                  to="/profile"
                  onClick={() => setMobileOpen(false)}
                  className="flex w-full items-center justify-center rounded-full bg-white/15 px-7 py-4 text-[16px] font-semibold text-white transition hover:bg-white/25"
                >
                  Hồ sơ cá nhân
                </Link>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex w-full items-center justify-center rounded-full bg-[#141414] px-7 py-4 text-[16px] font-semibold text-white transition hover:bg-zinc-800"
                >
                  Đăng nhập
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex w-full items-center justify-center rounded-full bg-[#141414] px-7 py-4 text-[16px] font-semibold text-white transition hover:bg-zinc-800"
                >
                  Đăng ký
                </Link>
              </div>
            )}

            {/* Nav Links */}
            <nav className="mt-12 flex flex-col gap-7 px-3">
              {navItems.map((item) =>
                item.isHash ? (
                  <a
                    key={item.label}
                    href={item.to}
                    onClick={handleHashNav}
                    className="text-[17px] font-medium text-white transition hover:opacity-80"
                  >
                    {item.label}
                  </a>
                ) : (
                  <NavLink
                    key={item.label}
                    to={item.to}
                    end={item.to === "/"}
                    onClick={() => setMobileOpen(false)}
                    className="text-[17px] font-medium text-white transition hover:opacity-80"
                  >
                    {item.label}
                  </NavLink>
                )
              )}

              {isLoggedIn && (
                <>
                  <Link
                    to="/favorites"
                    onClick={() => setMobileOpen(false)}
                    className="text-[17px] font-medium text-white transition hover:opacity-80"
                  >
                    Phòng yêu thích
                  </Link>
                  <Link
                    to="/bookings"
                    onClick={() => setMobileOpen(false)}
                    className="text-[17px] font-medium text-white transition hover:opacity-80"
                  >
                    Lịch xem phòng
                  </Link>
                  <Link
                    to="/logout"
                    onClick={() => setMobileOpen(false)}
                    className="text-[17px] font-medium text-red-200 transition hover:text-white"
                  >
                    Đăng xuất
                  </Link>
                </>
              )}
            </nav>
          </div>
        </div>
      )}
    </>
  );
};

export default Header;