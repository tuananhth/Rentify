import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="relative overflow-hidden bg-white pt-20 text-zinc-900">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-20 grid grid-cols-12 max-lg:gap-y-10 max-lg:text-center">
          <div className="col-span-12 lg:col-span-6">
            <Link to="/" className="mb-10 inline-block">
              <span className="text-[34px] font-bold tracking-tight text-zinc-950">
                Rentify
              </span>
            </Link>
            <p className="max-w-[350px] text-base leading-7 text-zinc-700 max-lg:mx-auto">
              Nền tảng tìm kiếm phòng trọ thông minh giúp người thuê kết nối trực tiếp với chủ trọ dễ dàng.
            </p>
          </div>

          <div className="col-span-12 max-lg:text-center lg:col-span-2">
            <h3 className="mb-8 text-lg font-medium text-zinc-950">Khám phá</h3>
            <ul className="[&>*:not(:last-child)]:mb-3">
              <li>
                <Link
                  to="/register"
                  className="relative inline-block overflow-hidden text-base capitalize text-zinc-700 before:absolute before:bottom-0 before:left-0 before:h-[1px] before:w-full before:origin-right before:scale-x-0 before:bg-zinc-900 before:transition-transform before:duration-500 before:content-[''] before:hover:origin-left before:hover:scale-x-100"
                >
                  Tạo tài khoản mới
                </Link>
              </li>
              <li>
                <Link
                  to="/login"
                  className="relative inline-block overflow-hidden text-base capitalize text-zinc-700 before:absolute before:bottom-0 before:left-0 before:h-[1px] before:w-full before:origin-right before:scale-x-0 before:bg-zinc-900 before:transition-transform before:duration-500 before:content-[''] before:hover:origin-left before:hover:scale-x-100"
                >
                  Đăng nhập
                </Link>
              </li>
              <li>
                <Link
                  to="/guide"
                  className="relative inline-block overflow-hidden text-base capitalize text-zinc-700 before:absolute before:bottom-0 before:left-0 before:h-[1px] before:w-full before:origin-right before:scale-x-0 before:bg-zinc-900 before:transition-transform before:duration-500 before:content-[''] before:hover:origin-left before:hover:scale-x-100"
                >
                  Hướng dẫn thuê phòng
                </Link>
              </li>
              <li>
                <Link
                  to="/rooms"
                  className="relative inline-block overflow-hidden text-base capitalize text-zinc-700 before:absolute before:bottom-0 before:left-0 before:h-[1px] before:w-full before:origin-right before:scale-x-0 before:bg-zinc-900 before:transition-transform before:duration-500 before:content-[''] before:hover:origin-left before:hover:scale-x-100"
                >
                  Tìm phòng trọ
                </Link>
              </li>
            </ul>
          </div>

          <div className="col-span-12 max-lg:text-center lg:col-span-2">
            <h3 className="mb-8 text-lg font-medium text-zinc-950">Mạng xã hội</h3>
            <ul className="[&>*:not(:last-child)]:mb-3">
              <li>
                <a
                  href="https://facebook.com"
                  target="_blank"
                  rel="noreferrer"
                  className="relative inline-block overflow-hidden text-base capitalize text-zinc-700 before:absolute before:bottom-0 before:left-0 before:h-[1px] before:w-full before:origin-right before:scale-x-0 before:bg-zinc-900 before:transition-transform before:duration-500 before:content-[''] before:hover:origin-left before:hover:scale-x-100"
                >
                  Facebook
                </a>
              </li>
              <li>
                <a
                  href="https://tiktok.com"
                  target="_blank"
                  rel="noreferrer"
                  className="relative inline-block overflow-hidden text-base capitalize text-zinc-700 before:absolute before:bottom-0 before:left-0 before:h-[1px] before:w-full before:origin-right before:scale-x-0 before:bg-zinc-900 before:transition-transform before:duration-500 before:content-[''] before:hover:origin-left before:hover:scale-x-100"
                >
                  TikTok
                </a>
              </li>
              <li>
                <a
                  href="https://youtube.com"
                  target="_blank"
                  rel="noreferrer"
                  className="relative inline-block overflow-hidden text-base capitalize text-zinc-700 before:absolute before:bottom-0 before:left-0 before:h-[1px] before:w-full before:origin-right before:scale-x-0 before:bg-zinc-900 before:transition-transform before:duration-500 before:content-[''] before:hover:origin-left before:hover:scale-x-100"
                >
                  Youtube
                </a>
              </li>
            </ul>
          </div>

          <div className="col-span-12 max-lg:text-center lg:col-span-2">
            <h3 className="mb-8 text-lg font-medium text-zinc-950">Liên hệ</h3>
            <p className="mb-3">
              <a
                href="mailto:support@rentify.vn"
                className="relative inline-block overflow-hidden text-base text-zinc-700 before:absolute before:bottom-0 before:left-0 before:h-[1px] before:w-full before:origin-right before:scale-x-0 before:bg-zinc-900 before:transition-transform before:duration-500 before:content-[''] before:hover:origin-left before:hover:scale-x-100"
              >
                support@rentify.vn
              </a>
            </p>
            <p className="mb-3">
              <a
                href="tel:19001234"
                className="relative inline-block overflow-hidden text-base text-zinc-700 before:absolute before:bottom-0 before:left-0 before:h-[1px] before:w-full before:origin-right before:scale-x-0 before:bg-zinc-900 before:transition-transform before:duration-500 before:content-[''] before:hover:origin-left before:hover:scale-x-100"
              >
                1900 1234
              </a>
            </p>
          </div>
        </div>

        <div className="w-full border-t border-dashed border-zinc-200" />

        <div className="py-10 max-lg:text-center">
          <div className="flex max-lg:flex-col lg:items-center">
            <p className="text-base text-zinc-700 max-lg:mb-10">
              Bản quyền thuộc Rentify
            </p>
            <ul className="flex items-center gap-8 max-lg:justify-center sm:gap-15 lg:ml-auto">
              <li>
                <Link
                  to="/pricing"
                  className="relative inline-block overflow-hidden text-base capitalize text-zinc-700 before:absolute before:bottom-0 before:left-0 before:h-[1px] before:w-full before:origin-right before:scale-x-0 before:bg-zinc-900 before:transition-transform before:duration-500 before:content-[''] before:hover:origin-left before:hover:scale-x-100"
                >
                  Chính sách bảo mật
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className="relative inline-block overflow-hidden text-base capitalize text-zinc-700 before:absolute before:bottom-0 before:left-0 before:h-[1px] before:w-full before:origin-right before:scale-x-0 before:bg-zinc-900 before:transition-transform before:duration-500 before:content-[''] before:hover:origin-left before:hover:scale-x-100"
                >
                  Điều khoản &amp; Dịch vụ
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;