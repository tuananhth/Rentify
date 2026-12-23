import { Link } from 'react-router-dom';
import { useState } from 'react';
import { useInfo } from '../../../hooks/useInfo';
import CreateRoomModal from '../../common/CreateRoomModal';

const Navbar = () => {
  const { info } = useInfo();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const isLoggedIn = Object.keys(info).length > 0;
  const isLandlord = info?.role === 'landlord';
  const isAdmin = info?.role === 'admin';
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isCategoryMenuOpen, setIsCategoryMenuOpen] = useState(false);
  const [isCreateRoomOpen, setIsCreateRoomOpen] = useState(false);

  const closeMenu = () => setIsMenuOpen(false);

  const toggleProfileMenu = () => {
    setIsProfileMenuOpen((prev) => !prev);
  };

  const toggleCategoryMenu = () => {
    setIsCategoryMenuOpen((prev) => !prev);
  };

  const closeCategoryMenu = () => setIsCategoryMenuOpen(false);

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="flex items-center gap-3 lg:gap-6">
          <Link to="/" className="shrink-0" onClick={closeMenu}>
            <span className="font-extrabold tracking-tight text-rent-primary lg:text-xl">
              RENT HOUSE
            </span>
          </Link>

          <div className="navbar-links hidden md:flex">
            <Link to="/" className="navbar-link">Trang chủ</Link>
            <Link to="/about" className="navbar-link">Giới thiệu</Link>

            <div className={`navbar-dropdown ${isCategoryMenuOpen ? "is-open" : ""}`}>
              <button
                type="button"
                className="navbar-dropdown-button"
                onClick={toggleCategoryMenu}
                aria-expanded={isCategoryMenuOpen}
              >
                Loại hình cho thuê
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  className="size-4"
                >
                  <path d="M4.5 7L10 12.5L15.5 7H4.5Z" />
                </svg>
              </button>

              <div className="navbar-dropdown-menu">
                <div className="navbar-dropdown-content">
                  <Link
                    to="/rooms"
                    onClick={closeCategoryMenu}
                    className="navbar-dropdown-item"
                  >
                    Phòng trọ
                  </Link>
                  <Link
                    to="/ky-tuc-xa"
                    onClick={closeCategoryMenu}
                    className="navbar-dropdown-item"
                  >
                    Ký túc xá
                  </Link>
                </div>
              </div>
            </div>

            <Link to="/contact" className="navbar-link">Liên hệ</Link>
          </div>
        </div>

        <div className="hidden items-center gap-2 md:flex">
          {!isLoggedIn ? (
            <>
              <Link to="/register" className="navbar-register">Đăng ký</Link>
              <Link to="/login" className="navbar-login">Đăng nhập</Link>
            </>
          ) : (
            <div className={`navbar-dropdown ${isProfileMenuOpen ? "is-open" : ""}`}>
              <button
                type="button"
                onClick={toggleProfileMenu}
                className="flex cursor-pointer items-center gap-1.5 text-sm font-medium text-rent-text hover:text-rent-primary"
                aria-expanded={isProfileMenuOpen}
                aria-label="Tài khoản"
              >
                {info?.avatar ? (
                  <img
                    src={info.avatar}
                    alt={info?.userName || "Avatar"}
                    className="size-9 rounded-full border border-rent-border object-cover"
                  />
                ) : (
                  <span className="flex size-9 items-center justify-center rounded-full bg-gray-400 text-white">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="size-5">
                      <path fillRule="evenodd" d="M7.5 6a4.5 4.5 0 1 1 9 0 4.5 4.5 0 0 1-9 0ZM3.751 20.105a8.25 8.25 0 0 1 16.498 0 .75.75 0 0 1-.437.695A18.683 18.683 0 0 1 12 22.5c-2.786 0-5.433-.608-7.812-1.7a.75.75 0 0 1-.437-.695Z" clipRule="evenodd" />
                    </svg>
                  </span>
                )}

                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  className="size-4"
                >
                  <path d="M4.5 7L10 12.5L15.5 7H4.5Z" />
                </svg>
              </button>

              <div className="navbar-dropdown-menu right-0 left-auto">
                <div className="navbar-dropdown-content">
                  {isAdmin ? (
                    <Link
                      to="/admin/dashboard"
                      onClick={() => setIsProfileMenuOpen(false)}
                      className="navbar-dropdown-item"
                    >
                      Quản trị hệ thống
                    </Link>
                  ) : (
                    <Link
                      to="/profile"
                      onClick={() => setIsProfileMenuOpen(false)}
                      className="navbar-dropdown-item"
                    >
                      Hồ sơ cá nhân
                    </Link>
                  )}

                  {isLandlord && (
                    <>
                      <Link
                        to="/landlord/rooms"
                        onClick={() => setIsProfileMenuOpen(false)}
                        className="navbar-dropdown-item"
                      >
                        Phòng của tôi
                      </Link>
                      <Link
                        to="/landlord/bookings"
                        onClick={() => setIsProfileMenuOpen(false)}
                        className="navbar-dropdown-item"
                      >
                        Duyệt lịch hẹn
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          setIsProfileMenuOpen(false);
                          setIsCreateRoomOpen(true);
                        }}
                        className="navbar-dropdown-item w-full cursor-pointer text-left"
                      >
                        Đăng tin
                      </button>
                    </>
                  )}

                  <Link
                    to="/logout"
                    onClick={() => setIsProfileMenuOpen(false)}
                    className="navbar-dropdown-item"
                  >
                    Đăng xuất
                  </Link>
                </div>
              </div>
            </div>
          )}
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
                <Link to="/about" onClick={closeMenu}>Giới thiệu</Link>
                <Link to="/rooms" onClick={closeMenu}>Phòng trọ</Link>
                <Link to="/ky-tuc-xa" onClick={closeMenu}>Ký túc xá</Link>
                <Link to="/contact" onClick={closeMenu}>Liên hệ</Link>

                {!isLoggedIn ? (
                  <>
                    <Link to="/login" onClick={closeMenu}>Đăng nhập</Link>
                    <Link to="/register" onClick={closeMenu}>Đăng ký</Link>
                  </>
                ) : (
                  <>
                    <Link
                      to={isAdmin ? "/admin/dashboard" : "/profile"}
                      onClick={closeMenu}
                    >
                      {isAdmin ? "Quản trị hệ thống" : "Hồ sơ cá nhân"}
                    </Link>

                    {isLandlord && (
                      <>
                        <Link to="/landlord/rooms" onClick={closeMenu}>Phòng của tôi</Link>
                        <Link to="/landlord/bookings" onClick={closeMenu}>Lịch hẹn của tôi</Link>
                        <button
                          type="button"
                          onClick={() => {
                            closeMenu();
                            setIsCreateRoomOpen(true);
                          }}
                          className="cursor-pointer text-left"
                        >
                          Đăng tin cho thuê
                        </button>
                      </>
                    )}

                    <Link to="/logout" onClick={closeMenu}>Đăng xuất</Link>
                  </>
                )}
              </div>
            </div>
          </>
        )}
      </div>

      {isLandlord && (
        <CreateRoomModal
          isOpen={isCreateRoomOpen}
          onClose={() => setIsCreateRoomOpen(false)}
        />
      )}
    </nav>
  );
};

export default Navbar;
