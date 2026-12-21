import { Link } from "react-router-dom";
import FAQ from "./home/FAQ";
import Benefits from "./home/Benefits";
import PlatformOverview from "./home/PlatformOverview";
import HowItWorks from "./home/HowItWorks";

const Home = () => {
  return (
    <>
      <section className="bg-rent-surface">
        <div className="mx-auto flex max-w-7xl flex-col-reverse items-center justify-between gap-6 px-4 pt-0 pb-6 sm:pt-2 sm:pb-8 md:flex-row md:gap-8 md:px-6 lg:gap-12 lg:pt-3 lg:pb-10">
          <div className="w-full md:w-1/2">
            <h1 className="text-center text-3xl font-bold leading-snug text-rent-primary md:text-left md:text-4xl">
              Tìm phòng dễ dàng
              <br />
              Kết nối nhanh chóng
            </h1>
            <p className="mx-auto mt-4 max-w-lg text-center text-sm leading-6 text-rent-text-secondary md:mx-0 md:text-left md:text-base">
              Nền tảng hỗ trợ tìm kiếm và kết nối phòng trọ nhanh chóng. Khám phá
              những không gian phù hợp với nhu cầu và ngân sách của bạn.
            </p>
            <ul className="mt-4 space-y-2 text-sm text-rent-text">
              <li className="flex items-center gap-2">
                <svg className="size-4 shrink-0 text-rent-primary" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 0 1 0 1.414l-7.5 7.5a1 1 0 0 1-1.414 0l-3.5-3.5a1 1 0 1 1 1.414-1.414l2.793 2.793 6.793-6.793a1 1 0 0 1 1.414 0Z" clipRule="evenodd" />
                </svg>
                Tìm kiếm phòng trọ theo nhu cầu
              </li>
              <li className="flex items-center gap-2">
                <svg className="size-4 shrink-0 text-rent-primary" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 0 1 0 1.414l-7.5 7.5a1 1 0 0 1-1.414 0l-3.5-3.5a1 1 0 1 1 1.414-1.414l2.793 2.793 6.793-6.793a1 1 0 0 1 1.414 0Z" clipRule="evenodd" />
                </svg>
                Kết nối trực tiếp với chủ trọ
              </li>
              <li className="flex items-center gap-2">
                <svg className="size-4 shrink-0 text-rent-primary" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 0 1 0 1.414l-7.5 7.5a1 1 0 0 1-1.414 0l-3.5-3.5a1 1 0 1 1 1.414-1.414l2.793 2.793 6.793-6.793a1 1 0 0 1 1.414 0Z" clipRule="evenodd" />
                </svg>
                Cập nhật thông tin phòng trọ liên tục
              </li>
            </ul>
            <Link to="/rooms" className="mt-6 flex w-full items-center justify-center rounded-xs bg-rent-primary 
              px-7 py-2.5 text-sm font-semibold text-white transition hover:bg-rent-primary-hover md:inline-flex md:w-auto">Khám phá ngay</Link>
          </div>
          <div className="flex w-full items-center justify-center md:w-[55%]">
            <img src="/images/hero-banner.png" alt="Tìm kiếm phòng trọ"
              className="h-auto w-full object-contain"/>
          </div>
        </div>
      </section>
      <Benefits />
      <PlatformOverview />
      <HowItWorks />
      <FAQ />
      <section className="bg-rent-surface pt-0 pb-6 sm:pt-0 sm:pb-8">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <div className="relative overflow-hidden rounded-md bg-gradient-to-r from-sky-950 to-blue-900 px-6 py-10 text-center text-white sm:px-10 sm:py-12">
            <div className="pointer-events-none absolute -left-5 top-8 size-20 rounded-full bg-white/5" />
            <div className="pointer-events-none absolute right-1/4 top-4 size-3 rounded-full bg-white/10" />
            <div className="pointer-events-none absolute right-12 top-10 size-8 rounded-full bg-white/5" />
            <div className="pointer-events-none absolute bottom-0 left-1/3 size-24 rounded-full bg-white/5" />
            <div className="relative z-10 mx-auto max-w-2xl">
              <h2 className="mb-2 text-xl font-bold sm:text-2xl">Tìm được phòng ưng ý chưa?</h2>
              <p className="mb-4 text-xs leading-relaxed text-blue-100 sm:text-sm">Khám phá hàng trăm phòng phù hợp với nhu cầu và ngân sách của bạn ngay hôm nay!</p>
              <Link to="/rooms" className="inline-flex items-center justify-center rounded-xs bg-sky-500 
                px-7 py-2 text-sm font-semibold text-white shadow-sm hover:bg-sky-400">Xem thêm</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default Home