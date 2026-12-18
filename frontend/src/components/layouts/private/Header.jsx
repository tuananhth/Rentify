import { Link } from "react-router-dom";
import { useInfo } from "../../../hooks/useInfo";

const Header = () => {
  const { info } = useInfo();
  const initial = info?.userName?.trim()?.charAt(0)?.toUpperCase() || "A";

  return (
    <header className="sticky top-0 z-40 flex h-14 items-center justify-between bg-[#ff7300] px-6 text-white">
      <div className="flex items-center gap-2">
        <svg xmlns="http://www.w3.org/2000/svg" className="size-5 shrink-0" viewBox="0 0 24 24" fill="currentColor">
          <path fillRule="evenodd" d="M12.516 2.17a.75.75 0 0 0-1.032 0 11.209 11.209 0 0 1-7.877 3.08.75.75 0 0 0-.722.515A12.74 12.74 0 0 0 2.25 9.75c0 5.942 4.064 10.933 9.563 12.348a.749.749 0 0 0 .374 0c5.499-1.415 9.563-6.406 9.563-12.348 0-1.39-.223-2.73-.635-3.985a.75.75 0 0 0-.722-.516l-.143.001c-2.996 0-5.717-1.17-7.734-3.08Zm3.094 8.016a.75.75 0 1 0-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 0 0-1.06 1.06l2.25 2.25a.75.75 0 0 0 1.14-.094l3.75-5.25Z" clipRule="evenodd" />
        </svg>
        <span className="text-sm font-medium">Quản trị hệ thống</span>
      </div>

      <div className="flex items-center gap-3">
        <span className="text-sm">
          Xin chào, {info?.userName || "Admin"}
        </span>
        <Link to="/" title="Về trang chủ" className="shrink-0">
          {info?.avatar ? (
            <img
              src={info.avatar}
              alt={info?.userName || "Admin"}
              className="size-8 rounded-full border-2 border-white object-cover"
            />
          ) : (
            <div className="flex size-8 items-center justify-center rounded-full border-2 border-white bg-red-600 text-xs font-bold text-white">
              {initial}
            </div>
          )}
        </Link>
      </div>
    </header>
  );
};

export default Header;
