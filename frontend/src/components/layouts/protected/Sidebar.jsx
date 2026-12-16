import { Link } from "react-router-dom";
import { useInfo } from "../../../hooks/useInfo";
import NavItem from "./NavItem";

const Sidebar = ({ collapsed, onToggle, mobileOpen, onCloseMobile }) => {
  const { info } = useInfo();
  const isLandlord = info?.role === "landlord";
  const isCollapsed = collapsed && !mobileOpen;

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/30 md:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        data-collapsed={isCollapsed || undefined}
        className={`group fixed inset-y-0 left-0 z-50 flex h-screen w-56 shrink-0 flex-col border-r border-rent-border bg-white shadow-[2px_0_8px_rgba(0,0,0,0.03)] transition-all duration-200 data-collapsed:w-[64px] md:sticky md:top-0 md:z-40 md:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Half-pill Collapse Toggle Tab on Right Edge (Desktop) */}
        <button
          type="button"
          onClick={onToggle}
          aria-label={isCollapsed ? "Mở rộng menu" : "Thu gọn menu"}
          className="absolute top-[33%] left-full z-50 hidden h-9 w-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-r-full bg-rent-primary text-white shadow-md transition-colors hover:bg-rent-primary-hover md:flex"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="size-3.5 transition-transform duration-200 group-data-collapsed:rotate-180"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="2.5"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
          </svg>
        </button>

        {/* Top Brand */}
        <div className="flex h-14 items-center justify-between border-b border-rent-border px-4 group-data-collapsed:justify-center group-data-collapsed:px-2">
          <Link to="/dashboard" className="shrink-0" onClick={onCloseMobile}>
            <span className="text-xl font-extrabold tracking-tight text-rent-primary">
              {isCollapsed ? "RH" : "RENT HOUSE"}
            </span>
          </Link>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Đóng menu"
            className="rounded-md p-1 text-rent-text-secondary hover:bg-slate-100 hover:text-rent-text md:hidden"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

      {/* Menu List */}
      <nav className="flex flex-1 flex-col overflow-y-auto py-1">
        <NavItem to="/dashboard" label="Tổng quan" collapsed={isCollapsed} onClick={onCloseMobile}>
          <svg xmlns="http://www.w3.org/2000/svg" className="size-[18px] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.9">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 0 0 2.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 0 0-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75 2.25 2.25 0 0 0-.1-.664m-5.8 0A2.251 2.251 0 0 1 13.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25Z" />
          </svg>
        </NavItem>

        <NavItem to="/profile" label="Hồ sơ cá nhân" collapsed={isCollapsed} onClick={onCloseMobile}>
          <svg xmlns="http://www.w3.org/2000/svg" className="size-[18px] shrink-0" viewBox="0 0 24 24" fill="currentColor">
            <path fillRule="evenodd" d="M7.5 6a4.5 4.5 0 1 1 9 0 4.5 4.5 0 0 1-9 0ZM3.751 20.105a8.25 8.25 0 0 1 16.498 0 .75.75 0 0 1-.437.695A18.683 18.683 0 0 1 12 22.5c-2.786 0-5.433-.608-7.812-1.7a.75.75 0 0 1-.437-.695Z" clipRule="evenodd" />
          </svg>
        </NavItem>

        <NavItem to="/favorites" label="Phòng yêu thích" collapsed={isCollapsed} onClick={onCloseMobile}>
          <svg xmlns="http://www.w3.org/2000/svg" className="size-[18px] shrink-0" viewBox="0 0 24 24" fill="currentColor">
            <path d="m11.645 20.91-.007-.003-.022-.012a15.247 15.247 0 0 1-.383-.218 25.18 25.18 0 0 1-4.244-3.17C4.688 15.36 2.25 12.174 2.25 8.25 2.25 5.322 4.714 3 7.688 3A5.5 5.5 0 0 1 12 5.052 5.5 5.5 0 0 1 16.313 3c2.973 0 5.437 2.322 5.437 5.25 0 3.925-2.438 7.111-4.739 9.256a25.175 25.175 0 0 1-4.244 3.17 15.247 15.247 0 0 1-.383.219l-.022.012-.007.004-.003.001a.752.752 0 0 1-.704 0l-.003-.001Z" />
          </svg>
        </NavItem>

        <NavItem to="/bookings" label="Đặt phòng" collapsed={isCollapsed} onClick={onCloseMobile}>
          <svg xmlns="http://www.w3.org/2000/svg" className="size-[18px] shrink-0" viewBox="0 0 24 24" fill="currentColor">
            <path fillRule="evenodd" d="M6.75 2.25A.75.75 0 0 1 7.5 3v1.5h9V3A.75.75 0 0 1 18 3v1.5h.75a3 3 0 0 1 3 3v11.25a3 3 0 0 1-3 3H5.25a3 3 0 0 1-3-3V7.5a3 3 0 0 1 3-3H6V3a.75.75 0 0 1 .75-.75Zm13.5 9a1.5 1.5 0 0 0-1.5-1.5H5.25a1.5 1.5 0 0 0-1.5 1.5v7.5a1.5 1.5 0 0 0 1.5 1.5h13.5a1.5 1.5 0 0 0 1.5-1.5v-7.5Z" clipRule="evenodd" />
          </svg>
        </NavItem>

        <NavItem to="/chat" label="Tin nhắn" collapsed={isCollapsed} onClick={onCloseMobile}>
          <svg xmlns="http://www.w3.org/2000/svg" className="size-[18px] shrink-0" viewBox="0 0 24 24" fill="currentColor">
            <path d="M1.5 8.67v8.58a3 3 0 0 0 3 3h15a3 3 0 0 0 3-3V8.67l-8.928 5.493a3 3 0 0 1-3.144 0L1.5 8.67Z" />
            <path d="M22.5 6.908V6.75a3 3 0 0 0-3-3h-15a3 3 0 0 0-3 3v.158l9.714 5.978a1.5 1.5 0 0 0 1.572 0L22.5 6.908Z" />
          </svg>
        </NavItem>

        <NavItem to="/notifications" label="Thông báo" collapsed={isCollapsed} onClick={onCloseMobile}>
          <svg xmlns="http://www.w3.org/2000/svg" className="size-[18px] shrink-0" viewBox="0 0 24 24" fill="currentColor">
            <path fillRule="evenodd" d="M5.25 9a6.75 6.75 0 0 1 13.5 0v.75c0 2.123.8 4.057 2.118 5.52a.75.75 0 0 1-.297 1.206c-1.544.57-3.16.99-4.831 1.243a3.75 3.75 0 1 1-7.48 0 24.585 24.585 0 0 1-4.831-1.244.75.75 0 0 1-.298-1.205A8.217 8.217 0 0 0 5.25 9.75V9Zm4.502 8.9a2.25 2.25 0 1 0 4.496 0 25.057 25.057 0 0 1-4.496 0Z" clipRule="evenodd" />
          </svg>
        </NavItem>

        {isLandlord && (
          <>
            <NavItem to="/landlord/rooms" label="Phòng của tôi" collapsed={isCollapsed} onClick={onCloseMobile}>
              <svg xmlns="http://www.w3.org/2000/svg" className="size-[18px] shrink-0" viewBox="0 0 24 24" fill="currentColor">
                <path d="M11.47 3.841a.75.75 0 0 1 1.06 0l8.69 8.69a.75.75 0 1 0 1.06-1.061l-8.689-8.69a2.25 2.25 0 0 0-3.182 0l-8.69 8.69a.75.75 0 1 0 1.061 1.06l8.69-8.689Z" />
                <path d="m12 5.432 8.159 8.159c.03.03.06.058.091.086v6.198c0 1.035-.84 1.875-1.875 1.875H15a.75.75 0 0 1-.75-.75v-4.5a.75.75 0 0 0-.75-.75h-3a.75.75 0 0 0-.75.75V21a.75.75 0 0 1-.75.75H5.625a1.875 1.875 0 0 1-1.875-1.875v-6.198a2.29 2.29 0 0 0 .091-.086L12 5.432Z" />
              </svg>
            </NavItem>

            <NavItem to="/landlord/bookings" label="Duyệt lịch hẹn" collapsed={isCollapsed} onClick={onCloseMobile}>
              <svg xmlns="http://www.w3.org/2000/svg" className="size-[18px] shrink-0" viewBox="0 0 24 24" fill="currentColor">
                <path fillRule="evenodd" d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12Zm13.36-1.814a.75.75 0 1 0-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 0 0-1.06 1.06l2.25 2.25a.75.75 0 0 0 1.14-.094l3.75-5.25Z" clipRule="evenodd" />
              </svg>
            </NavItem>
          </>
        )}

        <NavItem to="/" label="Về trang chủ" collapsed={isCollapsed} onClick={onCloseMobile} isAction>
          <svg xmlns="http://www.w3.org/2000/svg" className="size-[18px] shrink-0" viewBox="0 0 24 24" fill="currentColor">
            <path d="M11.47 3.841a.75.75 0 0 1 1.06 0l8.69 8.69a.75.75 0 1 0 1.06-1.061l-8.689-8.69a2.25 2.25 0 0 0-3.182 0l-8.69 8.69a.75.75 0 1 0 1.061 1.06l8.69-8.689Z" />
            <path d="m12 5.432 8.159 8.159c.03.03.06.058.091.086v6.198c0 1.035-.84 1.875-1.875 1.875H15a.75.75 0 0 1-.75-.75v-4.5a.75.75 0 0 0-.75-.75h-3a.75.75 0 0 0-.75.75V21a.75.75 0 0 1-.75.75H5.625a1.875 1.875 0 0 1-1.875-1.875v-6.198a2.29 2.29 0 0 0 .091-.086L12 5.432Z" />
          </svg>
        </NavItem>

        <NavItem to="/logout" label="Đăng xuất" collapsed={isCollapsed} onClick={onCloseMobile} isAction>
          <svg xmlns="http://www.w3.org/2000/svg" className="size-[18px] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.9">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15m3 0 3-3m0 0-3-3m3 3H9" />
          </svg>
        </NavItem>

        {!isCollapsed && (
          <div className="mt-3 border-t border-rent-border px-4 pt-3 text-[11px] text-rent-muted">
            v1.0.0 © 2026 RENT HOUSE
          </div>
        )}
      </nav>
    </aside>
    </>
  );
};

export default Sidebar;