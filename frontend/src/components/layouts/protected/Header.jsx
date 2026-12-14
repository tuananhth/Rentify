import { useState } from "react";
import { Link } from "react-router-dom";
import { useInfo } from "../../../hooks/useInfo";

const Header = () => {
  const { info } = useInfo();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const closeMenu = () => setIsMenuOpen(false);

  return (
    <header className="bg-rent-surface shadow-sm sticky top-0 z-50">
      <nav className="navbar">
        <div className="navbar-container">
          <div className="flex items-center gap-8 lg:gap-10">
            <Link to="/" className="shrink-0" onClick={closeMenu}>
              <span className="font-extrabold tracking-tight text-rent-primary lg:text-xl">
                RENT HOUSE
              </span> 
            </Link>

            <div className="navbar-links hidden md:flex">
              <Link to="/profile" className="navbar-link">Hồ sơ</Link>
              <Link to="/favorites" className="navbar-link">Yêu thích</Link>
              <Link to="/bookings" className="navbar-link">Đặt phòng</Link>
              <Link to="/chat" className="navbar-link">Tin nhắn</Link>
              <Link to="/notifications" className="navbar-link">Thông báo</Link>
            </div>
          </div>

          <div className="hidden items-center gap-3 md:flex">
            <div className="navbar-dropdown">
              <Link
                to="/profile"
                className="flex items-center gap-1.5 text-rent-text-secondary hover:text-rent-primary"
              >
                {info?.avatar ? (
                  <img
                    src={info.avatar}
                    alt={info?.userName || "Avatar"}
                    className="size-8 rounded-full border border-rent-border object-cover"
                  />
                ) : (
                  <span className="flex size-8 items-center justify-center rounded-full bg-gray-400 text-white">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="size-4">
                      <path fillRule="evenodd" d="M7.5 6a4.5 4.5 0 1 1 9 0 4.5 4.5 0 0 1-9 0ZM3.751 20.105a8.25 8.25 0 0 1 16.498 0 .75.75 0 0 1-.437.695A18.683 18.683 0 0 1 12 22.5c-2.786 0-5.433-.608-7.812-1.7a.75.75 0 0 1-.437-.695Z" clipRule="evenodd" />
                    </svg>
                  </span>
                )}
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="size-4">
                  <path fillRule="evenodd" d="M5.22 8.22a.75.75 0 0 1 1.06 0L10 11.94l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 9.28a.75.75 0 0 1 0-1.06Z" clipRule="evenodd" />
                </svg>
              </Link>
              <div className="navbar-dropdown-menu right-0 left-auto">
                <div className="navbar-dropdown-content">
                  <Link to="/" className="navbar-dropdown-item">Trang chủ</Link>
                  <Link to="/logout" className="navbar-dropdown-item">Đăng xuất</Link>
                </div>
              </div>
            </div>
          </div>

          <button
            type="button"
            className="navbar-mobile-toggle md:hidden"
            onClick={() => setIsMenuOpen(true)}
            aria-label="Menu"
            aria-expanded={isMenuOpen}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="size-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>

          {isMenuOpen && (
            <>
              <div
                className="fixed inset-0 z-50 bg-black/20 md:hidden"
                onClick={closeMenu}
              />
              <div className="navbar-mobile-menu md:hidden">
                <button
                  type="button"
                  className="navbar-mobile-close"
                  onClick={closeMenu}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m9 18 6-6-6-6" />
                  </svg>
                  <span>Menu</span>
                </button>

                <div className="navbar-mobile-links">
                  <Link to="/" onClick={closeMenu}>Trang chủ</Link>
                  <Link to="/profile" onClick={closeMenu}>Hồ sơ</Link>
                  <Link to="/favorites" onClick={closeMenu}>Yêu thích</Link>
                  <Link to="/bookings" onClick={closeMenu}>Đặt phòng</Link>
                  <Link to="/chat" onClick={closeMenu}>Tin nhắn</Link>
                  <Link to="/notifications" onClick={closeMenu}>Thông báo</Link>
                  <Link to="/logout" onClick={closeMenu}>Đăng xuất</Link>
                </div>
              </div>
            </>
          )}
        </div>
      </nav>
    </header>
  );
};

export default Header;