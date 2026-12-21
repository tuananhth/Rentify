import { useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { useInfo } from "../../hooks/useInfo";
import AvatarModal from "../common/AvatarModal";

const FeedLayout = () => {
  const { info } = useInfo();
  const isLoggedIn = Object.keys(info || {}).length > 0;
  const isLandlord = info?.role === "landlord";
  const isAdmin = info?.role === "admin";

  const [isAvatarModalOpen, setIsAvatarModalOpen] = useState(false);

  const displayName = info?.userName || info?.fullName || info?.email || "";
  const initials = displayName ? displayName.slice(0, 2).toUpperCase() : "RH";

  const navLinkClass = ({ isActive }) =>
    isLoggedIn && isActive
      ? "bg-blue-50/70 font-medium !text-rent-primary"
      : "";

  return (
    <div className="min-h-screen bg-[#f0f2f5] py-5">
      <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 md:px-6 lg:flex-row lg:items-start">
        {/* left */}
        <aside className="w-full shrink-0 space-y-3 lg:w-[250px]">
          <div className="flex items-center gap-3 rounded border border-gray-200 bg-white p-3 shadow-xs">
            {isLoggedIn ? (
              <>
                {info?.avatar ? (
                  <img
                    src={info.avatar}
                    alt={displayName}
                    className="size-10 shrink-0 rounded-sm border border-gray-200 object-cover"
                  />
                ) : (
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-sm bg-[#f58220] text-sm font-semibold text-white">
                    {initials}
                  </div>
                )}
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold text-rent-primary">
                    {displayName}
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsAvatarModalOpen(true)}
                    className="cursor-pointer text-xs text-gray-500 hover:text-gray-700 hover:underline"
                  >
                    Đổi ảnh đại diện
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="flex size-10 shrink-0 items-center justify-center rounded-sm bg-gray-200 text-gray-500">
                  <svg viewBox="0 0 24 24" fill="currentColor" className="size-5">
                    <path
                      fillRule="evenodd"
                      d="M7.5 6a4.5 4.5 0 1 1 9 0 4.5 4.5 0 0 1-9 0ZM3.751 20.105a8.25 8.25 0 0 1 16.498 0 .75.75 0 0 1-.437.695A18.683 18.683 0 0 1 12 22.5c-2.786 0-5.433-.608-7.812-1.7a.75.75 0 0 1-.437-.695Z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold text-gray-700">
                    Khách
                  </div>
                  <Link
                    to="/login"
                    className="text-xs text-[#1877f2] hover:underline"
                  >
                    Đăng nhập để tương tác
                  </Link>
                </div>
              </>
            )}
          </div>

          <div className="rounded border border-gray-200 bg-white shadow-xs">
            <NavLink
              to="/feed"
              className={({ isActive }) =>
                `flex items-center gap-2.5 border-b border-gray-100 px-4 py-3 text-sm font-medium transition hover:bg-gray-50 ${
                  isActive ? "text-rent-primary" : "text-gray-700"
                }`
              }
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6h-5v6H4a1 1 0 0 1-1-1v-9.5Z" />
              </svg>
              <span>Bảng tin</span>
            </NavLink>

            <nav
              className={`py-1.5 *:flex *:w-full *:items-center *:gap-3 *:px-4 *:py-2.5 *:text-left *:text-[13px] *:transition ${
                isLoggedIn
                  ? "*:text-gray-600 *:hover:bg-gray-50 *:hover:text-gray-900"
                  : "*:text-gray-400 *:hover:bg-gray-50 *:hover:text-gray-600"
              }`}
            >
              {(isAdmin || isLandlord) && (
                <NavLink
                  to={isAdmin ? "/admin/dashboard" : "/dashboard"}
                  className={navLinkClass}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4 shrink-0 text-gray-600">
                    <rect x="3" y="3" width="7" height="7" rx="1" />
                    <rect x="14" y="3" width="7" height="7" rx="1" />
                    <rect x="3" y="14" width="7" height="7" rx="1" />
                    <rect x="14" y="14" width="7" height="7" rx="1" />
                  </svg>
                  <span>{isAdmin ? "Quản trị hệ thống" : "Trang quản lý"}</span>
                </NavLink>
              )}

              <NavLink to={isLoggedIn ? "/chat" : "/login"} className={navLinkClass}>
                <svg viewBox="0 0 24 24" fill="currentColor" className="size-4 shrink-0 text-gray-600">
                  <path d="M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H8l-4 3v-3H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm3 5v2h10V9H7Zm0 4v2h7v-2H7Z" />
                </svg>
                <span>Tin nhắn</span>
              </NavLink>

              <NavLink to={isLoggedIn ? "/profile" : "/login"} className={navLinkClass}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4 shrink-0 text-gray-600">
                  <rect x="3" y="5" width="18" height="14" rx="2" />
                  <circle cx="9" cy="11" r="2" />
                  <path strokeLinecap="round" d="M6.5 15.5c.6-1.3 1.5-2 2.5-2s1.9.7 2.5 2M14 10h4M14 14h4" />
                </svg>
                <span>Hồ sơ của tôi</span>
              </NavLink>

              <NavLink to={isLoggedIn ? "/bookings" : "/login"} className={navLinkClass}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4 shrink-0 text-gray-600">
                  <rect x="3" y="4" width="18" height="17" rx="2" />
                  <path strokeLinecap="round" d="M8 2v4M16 2v4M3 10h18" />
                </svg>
                <span>Lịch hẹn</span>
              </NavLink>

              <NavLink to={isLoggedIn ? "/favorites" : "/login"} className={navLinkClass}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4 shrink-0 text-gray-600">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 20.5s-7.5-4.35-9.5-8.9C1.1 8.4 3.2 5 6.8 5c2 0 3.7 1.1 5.2 2.9C13.5 6.1 15.2 5 17.2 5c3.6 0 5.7 3.4 4.3 6.6-2 4.55-9.5 8.9-9.5 8.9Z" />
                </svg>
                <span>Yêu thích</span>
              </NavLink>

              <NavLink to={isLoggedIn ? "/notifications" : "/login"} className={navLinkClass}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4 shrink-0 text-gray-600">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.4-1.4A2 2 0 0 1 18 14.2V11a6 6 0 1 0-12 0v3.2a2 2 0 0 1-.6 1.4L4 17h5m6 0a3 3 0 1 1-6 0h6Z" />
                </svg>
                <span>Thông báo</span>
              </NavLink>

              {isLandlord && (
                <>
                  <NavLink to="/landlord/rooms" className={navLinkClass}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4 shrink-0 text-gray-600">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6" />
                    </svg>
                    <span>Phòng của tôi</span>
                  </NavLink>

                  <NavLink to="/landlord/bookings" className={navLinkClass}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4 shrink-0 text-gray-600">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2" />
                    </svg>
                    <span>Duyệt lịch hẹn</span>
                  </NavLink>
                </>
              )}
            </nav>

            <div className="border-t border-gray-100 px-4 py-3 text-[11px] leading-relaxed text-gray-400">
              <div>
                <a href="#" className="hover:underline">
                  Quyền riêng tư
                </a>{" "}
                |{" "}
                <a href="#" className="hover:underline">
                  Điều khoản sử dụng
                </a>
              </div>
              <div>
                <a href="#" className="hover:underline">
                  Góp ý
                </a>{" "}
                |{" "}
                <a href="#" className="hover:underline">
                  Hỗ trợ
                </a>{" "}
                | RentHouse © {new Date().getFullYear()}
              </div>
            </div>
          </div>
        </aside>

        {/* main & right */}
        <Outlet />

        <AvatarModal
          isOpen={isAvatarModalOpen}
          onClose={() => setIsAvatarModalOpen(false)}
        />
      </div>
    </div>
  );
};

export default FeedLayout;
