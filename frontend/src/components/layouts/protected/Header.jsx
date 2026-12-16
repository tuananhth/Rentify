import { Link } from "react-router-dom";
import { useInfo } from "../../../hooks/useInfo";

const Header = ({ onOpenMobile }) => {
  const { info } = useInfo();
  const initial = info?.userName?.trim()?.charAt(0)?.toLowerCase() || "u";

  return (
    <>
      {/* Mobile Top Bar */}
      <div className="sticky top-0 z-40 bg-rent-surface shadow-sm md:hidden">
        <nav className="navbar">
          <div className="navbar-container">
            <Link to="/dashboard" className="shrink-0">
              <span className="font-extrabold tracking-tight text-rent-primary lg:text-xl">
                RENT HOUSE
              </span>
            </Link>

            <button
              type="button"
              className="navbar-mobile-toggle md:hidden"
              onClick={onOpenMobile}
              aria-label="Menu"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="size-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </nav>
      </div>

      {/* Desktop Top Greeting & Avatar */}
      <header className="mb-4 hidden h-10 items-center justify-end md:flex">
        <div className="flex items-center gap-3">
          <span className="text-sm text-rent-text-secondary">
            Xin chào, {info?.userName || "bạn"}!
          </span>

          {info?.avatar ? (
            <img
              src={info.avatar}
              alt={info?.userName || "Avatar"}
              className="size-8 rounded-full border border-rent-border object-cover"
            />
          ) : (
            <span className="flex size-8 items-center justify-center rounded-full bg-gray-400 text-sm font-semibold text-white">
              {initial}
            </span>
          )}
        </div>
      </header>
    </>
  );
};

export default Header;