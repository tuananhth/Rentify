import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUp,
  Building2,
  CalendarCheck,
  Check,
  Delete,
  Filter,
  Heart,
  MapPin,
  MessageSquare,
  Mic,
  Search,
  Send,
  ShieldCheck,
  Smile,
  Star,
} from "lucide-react";

const solutionTabs = [
  {
    id: "map",
    label: "Tìm theo bản đồ",
    icon: MapPin,
    title: "Quan sát vị trí từng phòng ngay trên bản đồ khu vực",
    description:
      "Thay vì dò từng bài đăng rời rạc, Rentify hiển thị mức giá và vị trí trực quan giúp bạn nhanh chóng chọn phòng gần trường học hoặc nơi làm việc.",
    bullets: [
      "Pin giá thuê hiển thị rõ ràng theo từng khu vực",
      "Xem nhanh ảnh đại diện, diện tích và địa chỉ khi bấm vào",
      "Đồng bộ trực tiếp giữa danh sách phòng và bản đồ",
    ],
    image: "/images/overview.png",
    ctaText: "Mở bản đồ tìm phòng",
    ctaTo: "/rooms",
  },
  {
    id: "filter",
    label: "Lọc thông minh",
    icon: Filter,
    title: "Sàng lọc đúng ngân sách & nhu cầu trong vài giây",
    description:
      "Kết hợp linh hoạt bộ lọc quận/huyện, khoảng giá, diện tích và từ khóa để loại bỏ những tin đăng không phù hợp ngay từ đầu.",
    bullets: [
      "Lọc theo khu vực, mức giá và diện tích linh hoạt",
      "Sắp xếp theo phòng mới nhất hoặc giá tốt nhất",
      "Lưu lại các phòng ưng ý để dễ dàng so sánh sau",
    ],
    image: "/images/search-page.jpg",
    ctaText: "Thử bộ lọc ngay",
    ctaTo: "/rooms",
  },
  {
    id: "booking",
    label: "Đặt lịch trực tiếp",
    icon: CalendarCheck,
    title: "Hẹn lịch xem phòng thẳng với chủ phòng (Host)",
    description:
      "Chọn ngày giờ phù hợp, gửi ghi chú cho Host và theo dõi trạng thái xác nhận ngay trong tài khoản — hoàn toàn không qua môi giới.",
    bullets: [
      "Đặt lịch xem phòng online chỉ với vài thao tác",
      "Kết nối trực tiếp Host, tiết kiệm phí trung gian",
      "Nhận thông báo tức thì khi lịch hẹn được xác nhận",
    ],
    image: "/images/connection.jpg",
    ctaText: "Khám phá phòng trống",
    ctaTo: "/rooms",
  },
];

const featureHighlights = [
  {
    icon: ShieldCheck,
    title: "Thông tin phòng rõ ràng, minh bạch",
    description:
      "Giá thuê, diện tích, tiện ích đi kèm và trạng thái phòng trống được trình bày đầy đủ để bạn yên tâm trước khi đặt lịch.",
  },
  {
    icon: MessageSquare,
    title: "Kết nối trực tiếp Host — 0đ trung gian",
    description:
      "Liên hệ thẳng với chủ phòng ngay trên chi tiết tin đăng, chủ động trao đổi và chốt lịch hẹn nhanh chóng.",
  },
  {
    icon: Heart,
    title: "Lưu yêu thích & theo dõi đánh giá thực tế",
    description:
      "Xem nhận xét từ người thuê trước, chấm điểm sao và quản lý gọn gàng danh sách căn phòng bạn đang cân nhắc.",
  },
];

const steps = [
  {
    number: "01",
    title: "Tìm kiếm & lọc phòng",
    description:
      "Chọn khu vực trên bản đồ hoặc nhập mức giá, diện tích để xem ngay danh sách phòng phù hợp.",
  },
  {
    number: "02",
    title: "Xem chi tiết & so sánh",
    description:
      "Kiểm tra hình ảnh thực tế, tiện ích, đánh giá từ người dùng khác và lưu các phòng ưng ý.",
  },
  {
    number: "03",
    title: "Đặt lịch xem cùng Host",
    description:
      "Gửi lịch hẹn xem phòng trực tiếp, nhận xác nhận nhanh chóng và chuyển vào nơi ở mới an tâm.",
  },
];

const roomThumbs = [
  { src: "/images/search-page.jpg", alt: "Phòng studio sáng đẹp" },
  { src: "/images/connection.jpg", alt: "Kết nối chủ phòng nhanh" },
  { src: "/images/collaboration.jpg", alt: "Không gian sống hiện đại" },
  { src: "/images/overview.png", alt: "Bản đồ tìm phòng Rentify" },
];

const Home = () => {
  const [activeTabId, setActiveTabId] = useState(solutionTabs[0].id);
  const activeTab =
    solutionTabs.find((tab) => tab.id === activeTabId) || solutionTabs[0];

  return (
    <main className="overflow-x-clip bg-white text-zinc-900">
      <section className="relative overflow-hidden bg-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-[-6%] top-[-18%] h-[680px] w-[680px] rounded-full bg-[radial-gradient(circle,rgba(0,82,204,0.13)_0%,rgba(234,242,255,0.45)_38%,rgba(255,255,255,0)_72%)] lg:h-[820px] lg:w-[820px]"
        />

        <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 pt-8 pb-12 sm:gap-12 sm:px-6 sm:pt-12 sm:pb-16 lg:min-h-[680px] lg:grid-cols-12 lg:gap-6 lg:px-8 lg:pt-14 lg:pb-20">
          <div className="lg:col-span-5 lg:pb-16">
            <h1 className="text-[32px] font-bold leading-[1.14] tracking-[-0.025em] text-[#1a1a1a] sm:text-[44px] lg:whitespace-nowrap lg:text-[42px] xl:text-[48px]">
              Nền tảng tìm phòng
            </h1>

            <p className="mt-4 max-w-[460px] text-[14px] leading-[1.65] text-zinc-600 sm:mt-6 sm:text-[16px] sm:leading-[1.7]">
              <strong className="font-semibold text-[#1a1a1a]">
                Tiết kiệm thời gian – Kết nối trực tiếp Host
              </strong>{" "}
              nhờ <strong className="font-semibold text-[#1a1a1a]">Rentify</strong>.
              <br className="hidden sm:block" />{" "}
              <strong className="font-semibold text-[#1a1a1a]">Tìm kiếm phòng</strong> qua{" "}
              <strong className="font-semibold text-[#1a1a1a]">bản đồ &amp; bộ lọc thông minh</strong>, xem
              thông tin minh bạch và <strong className="font-semibold text-[#1a1a1a]">đặt lịch xem phòng</strong> dễ
              dàng chỉ trong vài bước.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3 sm:mt-8 sm:gap-3.5">
              <Link
                to="/rooms"
                className="inline-flex items-center justify-center rounded-full bg-[#1e1e1e] px-5 py-2.5 text-[13px] font-semibold text-white shadow-sm transition hover:bg-zinc-800 sm:px-7 sm:py-3.5 sm:text-[14px]"
              >
                Tìm phòng ngay
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center justify-center rounded-full bg-rent-primary px-5 py-2.5 text-[13px] font-semibold text-white shadow-xs transition hover:bg-rent-primary-hover sm:px-7 sm:py-3.5 sm:text-[14px]"
              >
                Đăng ký miễn phí
              </Link>
            </div>
          </div>

          <div className="relative flex w-full items-start justify-center lg:col-span-7 lg:justify-end">
            <div className="relative h-[555px] w-full max-w-[380px] sm:h-[610px] sm:max-w-[620px] lg:h-[620px] lg:max-w-[650px]">
              <div className="absolute left-1/2 top-0 flex h-[548px] w-[268px] -translate-x-1/2 flex-col overflow-hidden rounded-[2.4rem] border-[4px] border-[#1e1e1e] bg-white pt-5 shadow-[0_20px_60px_rgba(0,69,168,0.08)] sm:h-[600px] sm:w-[310px] sm:rounded-[2.6rem] sm:pt-6 lg:left-auto lg:right-[108px] lg:h-[615px] lg:w-[325px] lg:translate-x-0">
                <p className="text-center text-[17px] font-bold tracking-tight text-[#1a1a1a] sm:text-[19px]">
                  Rentify App
                </p>

                <div className="mt-4 flex items-center justify-center gap-1.5 px-3 sm:mt-5">
                  {roomThumbs.map((thumb, idx) => (
                    <div
                      key={idx}
                      className="size-10 shrink-0 overflow-hidden rounded-full border-[1.5px] border-rent-primary/80 bg-white p-[2px] sm:size-12"
                    >
                      <img
                        src={thumb.src}
                        alt={thumb.alt}
                        className="size-full rounded-full object-cover"
                      />
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex-1" />

                <div className="mx-3.5 mb-2.5 flex items-center gap-2 rounded-xl border border-zinc-200/80 bg-zinc-50/70 px-3 py-2 sm:mb-3">
                  <span className="flex-1 truncate text-[11px] text-zinc-400">
                    Nhập khu vực hoặc mức giá...
                  </span>
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-rent-primary text-white">
                    <Send className="size-3.5" />
                  </span>
                </div>

                <div className="space-y-1.5 bg-zinc-200/70 px-2 pt-2.5 pb-3">
                  <div className="grid grid-cols-10 gap-1">
                    {["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"].map((key) => (
                      <span
                        key={key}
                        className="flex h-7 items-center justify-center rounded-[5px] bg-white text-[10px] font-medium text-zinc-700 shadow-[0_1px_0_rgba(0,0,0,0.18)] sm:h-8 sm:text-[11px]"
                      >
                        {key}
                      </span>
                    ))}
                  </div>
                  <div className="grid grid-cols-9 gap-1 px-3">
                    {["A", "S", "D", "F", "G", "H", "J", "K", "L"].map((key) => (
                      <span
                        key={key}
                        className="flex h-7 items-center justify-center rounded-[5px] bg-white text-[10px] font-medium text-zinc-700 shadow-[0_1px_0_rgba(0,0,0,0.18)] sm:h-8 sm:text-[11px]"
                      >
                        {key}
                      </span>
                    ))}
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[5px] bg-zinc-300/90 text-zinc-700 shadow-[0_1px_0_rgba(0,0,0,0.15)] sm:h-8 sm:w-8">
                      <ArrowUp className="size-3.5" />
                    </span>
                    <div className="grid flex-1 grid-cols-7 gap-1">
                      {["Z", "X", "C", "V", "B", "N", "M"].map((key) => (
                        <span
                          key={key}
                          className="flex h-7 items-center justify-center rounded-[5px] bg-white text-[10px] font-medium text-zinc-700 shadow-[0_1px_0_rgba(0,0,0,0.18)] sm:h-8 sm:text-[11px]"
                        >
                          {key}
                        </span>
                      ))}
                    </div>
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[5px] bg-zinc-300/90 text-zinc-700 shadow-[0_1px_0_rgba(0,0,0,0.15)] sm:h-8 sm:w-8">
                      <Delete className="size-3.5" />
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="flex h-7 w-11 shrink-0 items-center justify-center rounded-[5px] bg-zinc-300/90 text-[10px] font-medium text-zinc-700 shadow-[0_1px_0_rgba(0,0,0,0.15)] sm:h-8 sm:w-12">
                      123
                    </span>
                    <span className="flex h-7 flex-1 items-center justify-center rounded-[5px] bg-white text-[10px] text-zinc-600 shadow-[0_1px_0_rgba(0,0,0,0.18)] sm:h-8">
                      space
                    </span>
                    <span className="flex h-7 w-11 shrink-0 items-center justify-center rounded-[5px] bg-zinc-300/90 text-[10px] font-medium text-zinc-700 shadow-[0_1px_0_rgba(0,0,0,0.15)] sm:h-8 sm:w-12">
                      return
                    </span>
                  </div>
                  <div className="flex items-center justify-between px-4 pt-1 text-zinc-500">
                    <Smile className="size-4" />
                    <Mic className="size-4" />
                  </div>
                  <div className="mx-auto mt-1 h-1 w-24 rounded-full bg-zinc-400/60" />
                </div>
              </div>

              <svg
                aria-hidden="true"
                className="pointer-events-none absolute left-[-14px] top-[160px] z-10 h-[250px] w-[110px] sm:left-0 sm:top-[172px] sm:h-[260px]"
                viewBox="0 0 110 260"
                fill="none"
              >
                <path
                  d="M46 62 V118 Q46 136 64 136 H72"
                  stroke="#d4d4d8"
                  strokeWidth="1.2"
                  strokeDasharray="3 3"
                />
                <path
                  d="M46 118 V204 Q46 222 64 222 H72"
                  stroke="#d4d4d8"
                  strokeWidth="1.2"
                  strokeDasharray="3 3"
                />
              </svg>

              <div className="absolute right-0 top-[68px] z-30 w-[206px] rounded-2xl bg-white p-1 shadow-[0_12px_30px_rgba(0,0,0,0.08)] sm:top-[86px] sm:w-[238px] lg:right-0 lg:w-[252px]">
                <div className="flex items-start gap-2 rounded-[12px] border border-dashed border-zinc-200 p-2 sm:gap-2.5 sm:p-2.5">
                  <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-zinc-900 text-[11px] font-bold text-white sm:size-8 sm:text-xs">
                    K
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold leading-tight text-[#1a1a1a] sm:text-[12px]">
                      Khách tìm phòng
                    </p>
                    <p className="mt-0.5 text-[10px] leading-[1.35] text-zinc-500 sm:text-[10.5px]">
                      Phòng studio này giá bao nhiêu vậy ạ?
                    </p>
                    <img
                      src="/images/collaboration.jpg"
                      alt="Ảnh phòng studio"
                      className="mt-1.5 h-10 w-12 rounded-md border border-zinc-100 object-cover sm:mt-2 sm:h-12 sm:w-14"
                    />
                  </div>
                </div>
              </div>

              <div className="absolute left-0 top-[160px] z-20 w-[216px] rounded-2xl bg-white p-1 shadow-[0_10px_26px_rgba(0,0,0,0.07)] sm:left-[28px] sm:top-[172px] sm:w-[242px] lg:w-[254px]">
                <div className="flex items-center gap-2 rounded-[12px] border border-dashed border-zinc-200 px-2.5 py-2 sm:gap-2.5 sm:px-3 sm:py-2.5">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-rent-primary text-[12px] font-bold text-white sm:size-8 sm:text-[13px]">
                    R
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold leading-tight text-[#1a1a1a] sm:text-[12px]">
                      Rentify
                    </p>
                    <p className="mt-0.5 text-[10px] leading-[1.35] text-zinc-600 sm:text-[10.5px]">
                      Studio ban công thoáng, giá 3.200.000 VNĐ/tháng.
                    </p>
                  </div>
                </div>
              </div>

              <div className="absolute left-[40px] top-[252px] z-20 w-[214px] rounded-2xl bg-white p-1 shadow-[0_10px_26px_rgba(0,0,0,0.07)] sm:left-[68px] sm:top-[270px] sm:w-[240px] lg:w-[252px]">
                <div className="flex items-center gap-2 rounded-[12px] border border-dashed border-zinc-200 px-2.5 py-2 sm:gap-2.5 sm:px-3 sm:py-2.5">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-rent-primary text-[12px] font-bold text-white sm:size-8 sm:text-[13px]">
                    R
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold leading-tight text-[#1a1a1a] sm:text-[12px]">
                      Rentify
                    </p>
                    <p className="mt-0.5 text-[10px] leading-[1.35] text-zinc-600 sm:text-[10.5px]">
                      Miễn phí gửi xe, kết nối trực tiếp chủ phòng.
                    </p>
                  </div>
                </div>
              </div>

              <div className="absolute left-[40px] top-[340px] z-20 w-[210px] rounded-2xl bg-white p-1 shadow-[0_10px_26px_rgba(0,0,0,0.07)] sm:left-[68px] sm:top-[364px] sm:w-[236px] lg:w-[248px]">
                <div className="flex items-center gap-2 rounded-[12px] border border-dashed border-zinc-200 px-2.5 py-2 sm:gap-2.5 sm:px-3 sm:py-2.5">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-rent-primary text-[12px] font-bold text-white sm:size-8 sm:text-[13px]">
                    R
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold leading-tight text-[#1a1a1a] sm:text-[12px]">
                      Rentify
                    </p>
                    <p className="mt-0.5 text-[10px] leading-[1.35] text-zinc-600 sm:text-[10.5px]">
                      Bạn muốn đặt lịch xem phòng không?
                    </p>
                  </div>
                </div>
              </div>

              <div className="absolute right-0 top-[422px] z-30 w-[202px] rounded-2xl bg-white p-1 shadow-[0_12px_30px_rgba(0,0,0,0.08)] sm:top-[462px] sm:w-[224px] lg:right-0 lg:w-[238px]">
                <div className="flex items-center gap-2 rounded-[12px] border border-dashed border-zinc-200 px-2.5 py-2 sm:gap-2.5 sm:px-3 sm:py-2.5">
                  <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-zinc-900 text-[10px] font-bold text-white sm:size-8 sm:text-[11px]">
                    N
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold leading-tight text-[#1a1a1a] sm:text-[12px]">
                      Người dùng
                    </p>
                    <p className="mt-0.5 text-[10px] text-zinc-500 sm:text-[10.5px]">
                      Tôi muốn đặt lịch chiều nay!
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};

export default Home;