import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import {
  ArrowLeft,
  Bell,
  Building2,
  CalendarCheck,
  CalendarClock,
  ChevronDown,
  Heart,
  Home,
  LayoutDashboard,
  Plus,
  User,
  X,
} from "lucide-react";
import { useInfo } from "../../hooks/useInfo";

const mainMenuItems = [
  { label: "Tổng quan", to: "/dashboard", icon: LayoutDashboard, end: true },
  { label: "Phòng yêu thích", to: "/favorites", icon: Heart },
  { label: "Lịch xem phòng", to: "/bookings", icon: CalendarCheck },
  { label: "Thông báo", to: "/notifications", icon: Bell },
  { label: "Hồ sơ cá nhân", to: "/profile", icon: User },
];

const hostMenuItems = [
  { label: "Phòng của tôi", to: "/host/rooms", icon: Building2 },
  { label: "Lịch hẹn khách", to: "/host/bookings", icon: CalendarClock },
];

const SidebarContent = ({ collapsed, onCloseMobile }) => {
  const { info } = useInfo() || {};
  const canManageHost = info?.role === "host" || info?.role === "admin";
  const [hostOpen, setHostOpen] = useState(true);

  const visibleMainMenuItems = canManageHost
    ? mainMenuItems
    : mainMenuItems.filter((item) => item.to !== "/dashboard");

  const renderNavLink = ({ label, to, icon: Icon, end }) => (
    <NavLink
      key={to}
      to={to}
      end={end}
      onClick={onCloseMobile}
      title={collapsed ? label : undefined}
      className={({ isActive }) =>
        `group flex items-center gap-3 rounded-xl px-3 py-2 text-[14px] transition-colors ${
          collapsed ? "justify-center px-2" : ""
        } ${
          isActive
            ? "bg-zinc-100 font-semibold text-zinc-950"
            : "font-medium text-zinc-500 hover:bg-zinc-50 hover:text-zinc-900"
        }`
      }
    >
      {({ isActive }) => (
        <>
          <Icon
            className={`size-[18px] shrink-0 transition-colors ${
              isActive
                ? "text-zinc-950"
                : "text-zinc-400 group-hover:text-zinc-700"
            }`}
            strokeWidth={isActive ? 2.2 : 1.8}
          />
          {!collapsed && <span className="truncate">{label}</span>}
        </>
      )}
    </NavLink>
  );

  return (
    <div className="flex h-full flex-col bg-white">
      {/* Brand */}
      <div
        className={`relative flex h-[72px] shrink-0 items-center justify-center border-b border-zinc-100 ${
          collapsed ? "px-2" : "px-6"
        }`}
      >
        <Link
          to="/"
          onClick={onCloseMobile}
          className="flex items-center justify-center"
        >
          {collapsed ? (
            <span className="flex size-9 items-center justify-center rounded-xl bg-zinc-950 text-base font-bold text-white">
              R
            </span>
          ) : (
            <span className="text-[24px] font-bold tracking-tight text-zinc-950">
              Rentify
            </span>
          )}
        </Link>

        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Đóng menu"
            className="absolute right-4 flex size-8 items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 lg:hidden"
          >
            <X className="size-4" />
          </button>
        )}
      </div>

      {/* Navigation */}
      <div className="flex-1 px-3 pt-4 pb-3">
        {!collapsed && (
          <Link
            to="/"
            onClick={onCloseMobile}
            className="mb-4 flex items-center gap-1.5 px-3 text-[12px] font-medium text-zinc-400 transition-colors hover:text-zinc-700"
          >
            <ArrowLeft className="size-3.5" />
            <span>Quay lại trang chủ</span>
          </Link>
        )}

        {/* Group 1 */}
        <div className="mb-4">
          {!collapsed && (
            <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              Tài khoản
            </p>
          )}
          <nav className="space-y-1">
            {visibleMainMenuItems.map(renderNavLink)}
          </nav>
        </div>

        {/* Group 2 */}
        {canManageHost && (
          <div>
            {!collapsed ? (
              <button
                type="button"
                onClick={() => setHostOpen((prev) => !prev)}
                className="mb-2 flex w-full cursor-pointer items-center justify-between px-3 text-[11px] font-semibold uppercase tracking-wider text-zinc-400 transition-colors hover:text-zinc-600"
              >
                <span>Dành cho Host</span>
                <ChevronDown
                  className={`size-3.5 transition-transform ${
                    hostOpen ? "rotate-0" : "-rotate-90"
                  }`}
                />
              </button>
            ) : (
              <div className="mx-2 my-3 border-t border-zinc-100" />
            )}

            {(collapsed || hostOpen) && (
              <nav className="space-y-1">{hostMenuItems.map(renderNavLink)}</nav>
            )}
          </div>
        )}
      </div>

      {/* Bottom Promo Card */}
      {canManageHost &&
        (!collapsed ? (
          <div className="p-3 pt-1">
            <div className="rounded-2xl bg-rent-primary-light p-3.5 text-center">
              <div className="mx-auto mb-2 flex size-9 items-center justify-center rounded-full bg-rent-primary/10 text-rent-primary">
                <Home className="size-4.5" />
              </div>
              <p className="mb-2.5 text-[13px] font-semibold text-zinc-800">
                Đăng tin cho thuê nhanh
              </p>
              <Link
                to="/host/rooms"
                onClick={onCloseMobile}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-zinc-950 px-3 py-2 text-[13px] font-medium text-white transition hover:bg-zinc-800"
              >
                <Plus className="size-4" />
                <span>Đăng phòng mới</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="flex justify-center p-3">
            <Link
              to="/host/rooms"
              title="Đăng phòng mới"
              className="flex size-10 items-center justify-center rounded-xl bg-zinc-950 text-white transition hover:bg-zinc-800"
            >
              <Plus className="size-4" />
            </Link>
          </div>
        ))}
    </div>
  );
};

const Sidebar = ({ collapsed, mobileOpen, onCloseMobile }) => {
  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden shrink-0 border-r border-zinc-200/80 bg-white transition-[width] duration-200 lg:block ${
          collapsed ? "w-[74px]" : "w-[252px]"
        }`}
      >
        <div className="sticky top-0 h-screen">
          <SidebarContent collapsed={collapsed} />
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-zinc-950/30 backdrop-blur-[1px]"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 h-full w-[260px] max-w-[85vw] border-r border-zinc-200 bg-white shadow-xl">
            <SidebarContent collapsed={false} onCloseMobile={onCloseMobile} />
          </aside>
        </div>
      )}
    </>
  );
};

export default Sidebar;
