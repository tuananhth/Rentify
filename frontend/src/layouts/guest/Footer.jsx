import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="w-full bg-neutral-50 text-neutral-500">
      <div className="mx-auto flex w-full max-w-7xl flex-col justify-between gap-8 px-4 py-6 md:px-6 lg:flex-row lg:items-start lg:gap-12">
        <div className="flex flex-col lg:max-w-[440px]">
          <Link
            to="/"
            className="mb-2.5 inline-block w-fit border-b-2 border-rent-accent pb-0.5 text-sm leading-tight"
          >
            <span className="text-sm font-bold tracking-wide text-rent-primary">
              RENT HOUSE
            </span>
          </Link>
          <p className="text-[13px] leading-relaxed text-neutral-500">
            RENT - Nền tảng kết nối người thuê và chủ trọ, giúp bạn dễ dàng tìm
            kiếm không gian sống phù hợp, tiết kiệm thời gian và chi phí.
          </p>
          <p className="mt-3 text-[13px] font-normal text-neutral-500">
            © Copyright 2026 by RentHouse. All Rights Reserved.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 sm:grid-cols-3 lg:gap-12">
          <div className="flex flex-col">
            <h3 className="mb-2.5 inline-block w-fit border-b-2 border-rent-accent pb-0.5 text-sm leading-tight font-bold text-rent-text">
              Hệ thống
            </h3>
            <div className="flex flex-col gap-1.5 text-[13px] text-neutral-500">
              <Link to="#" className="w-fit transition-colors duration-200 hover:text-rent-primary">
                Blog
              </Link>
              <Link to="#" className="w-fit transition-colors duration-200 hover:text-rent-primary">
                Hướng dẫn
              </Link>
              <Link to="/contact" className="w-fit transition-colors duration-200 hover:text-rent-primary">
                Liên hệ
              </Link>
            </div>
          </div>

          <div className="flex flex-col">
            <h3 className="mb-2.5 inline-block w-fit border-b-2 border-rent-accent pb-0.5 text-sm leading-tight font-bold text-rent-text">
              Dành cho chủ trọ
            </h3>
            <div className="flex flex-col gap-1.5 text-[13px] text-neutral-500">
              <Link to="#" className="w-fit transition-colors duration-200 hover:text-rent-primary">
                Giới thiệu
              </Link>
              <Link to="/landlord/rooms/create" className="w-fit transition-colors duration-200 hover:text-rent-primary">
                Đăng tin cho thuê
              </Link>
              <Link to="#" className="w-fit transition-colors duration-200 hover:text-rent-primary">
                Quản lý phòng trọ
              </Link>
            </div>
          </div>

          <div className="flex flex-col">
            <h3 className="mb-2.5 inline-block w-fit border-b-2 border-rent-accent pb-0.5 text-sm leading-tight font-bold text-rent-text">
              Trợ giúp
            </h3>
            <div className="flex flex-col gap-1.5 text-[13px] text-neutral-500">
              <Link to="/contact" className="w-fit transition-colors duration-200 hover:text-rent-primary">
                Liên hệ với chúng tôi
              </Link>
              <Link to="#" className="w-fit transition-colors duration-200 hover:text-rent-primary">
                Câu hỏi thường gặp
              </Link>
              <Link to="#" className="w-fit transition-colors duration-200 hover:text-rent-primary">
                Điều khoản sử dụng
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;