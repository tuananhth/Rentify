import { useState } from "react";
import { Check, X } from "lucide-react";

const PlanButton = ({ children }) => {
  const [phase, setPhase] = useState("idle"); // "idle" | "in" | "out"

  const bgPositionClass =
    phase === "in"
      ? "translate-x-0 transition-transform duration-500 ease-out"
      : phase === "out"
        ? "translate-x-[102%] transition-transform duration-500 ease-out"
        : "-translate-x-[102%] transition-none";

  return (
    <button
      type="button"
      onMouseEnter={() => setPhase("in")}
      onMouseLeave={() => setPhase("out")}
      className="relative mt-8 w-full cursor-pointer overflow-hidden rounded-full border border-zinc-200 bg-white px-6 py-3.5 text-sm font-medium text-zinc-900"
    >
      <span
        aria-hidden="true"
        onTransitionEnd={() => {
          if (phase === "out") setPhase("idle");
        }}
        className={`absolute inset-0 rounded-full bg-zinc-950 ${bgPositionClass}`}
      />
      <span
        className={`relative z-10 transition-colors duration-300 ${
          phase === "in" ? "text-white" : "text-zinc-900"
        }`}
      >
        {children}
      </span>
    </button>
  );
};

const plans = [
  {
    id: "starter",
    price: "Miễn phí",
    period: "7 ngày dùng thử",
    name: "Starter",
    description:
      "Dành cho chủ phòng mới bắt đầu muốn trải nghiệm các tính năng cơ bản.",
    boxClass: "bg-rent-primary-light text-rent-text",
    descClass: "text-rent-text-secondary",
    buttonText: "Chọn gói này",
    features: [
      { text: "Tối đa 3 tin đăng phòng", included: true, bold: true },
      { text: "Hiển thị trên bản đồ khu vực", included: true },
      { text: "Quản lý danh sách phòng", included: true },
      { text: "Nhắn tin trực tiếp với người thuê", included: true },
      { text: "Báo cáo lượt xem hàng tuần", included: false },
      { text: "Đẩy tin ưu tiên lên đầu trang", included: false },
      { text: "Gắn nhãn phòng xác thực", included: false },
      { text: "Quản lý nhiều chi nhánh", included: false },
      { text: "Thống kê theo thời gian thực", included: false },
      { text: "Hỗ trợ ưu tiên 24/7", included: false },
      { text: "Tư vấn chiến lược cho thuê", included: false },
      { text: "Tùy chỉnh tính năng sâu", included: false },
    ],
  },
  {
    id: "essentials",
    price: "299k",
    period: "Theo tháng",
    name: "Essentials",
    description:
      "Gói cơ bản với đầy đủ tính năng thiết yếu cho chủ trọ cá nhân.",
    boxClass: "bg-rent-secondary text-rent-text",
    descClass: "text-rent-text-secondary",
    buttonText: "Chọn gói này",
    features: [
      { text: "Tối đa 15 tin đăng phòng", included: true, bold: true },
      { text: "Hiển thị trên bản đồ khu vực", included: true },
      { text: "Quản lý danh sách phòng", included: true },
      { text: "Nhắn tin trực tiếp với người thuê", included: true },
      { text: "Báo cáo lượt xem hàng tuần", included: true },
      { text: "Đẩy tin ưu tiên lên đầu trang", included: true },
      { text: "Gắn nhãn phòng xác thực", included: false },
      { text: "Quản lý nhiều chi nhánh", included: false },
      { text: "Thống kê theo thời gian thực", included: false },
      { text: "Hỗ trợ ưu tiên 24/7", included: false },
      { text: "Tư vấn chiến lược cho thuê", included: false },
      { text: "Tùy chỉnh tính năng sâu", included: false },
    ],
  },
  {
    id: "elite",
    price: "599k",
    period: "Theo tháng",
    name: "Elite",
    description:
      "Gói nâng cao với đẩy tin nổi bật và nhiều công cụ quản lý mạnh mẽ.",
    boxClass: "bg-rent-primary text-white",
    descClass: "text-blue-100",
    buttonText: "Chọn gói này",
    features: [
      { text: "Tối đa 50 tin đăng phòng", included: true, bold: true },
      { text: "Hiển thị trên bản đồ khu vực", included: true },
      { text: "Quản lý danh sách phòng", included: true },
      { text: "Nhắn tin trực tiếp với người thuê", included: true },
      { text: "Báo cáo lượt xem hàng tuần", included: true },
      { text: "Đẩy tin ưu tiên lên đầu trang", included: true },
      { text: "Gắn nhãn phòng xác thực", included: true },
      { text: "Quản lý nhiều chi nhánh", included: false },
      { text: "Thống kê theo thời gian thực", included: false },
      { text: "Hỗ trợ ưu tiên 24/7", included: false },
      { text: "Tư vấn chiến lược cho thuê", included: false },
      { text: "Tùy chỉnh tính năng sâu", included: false },
    ],
  },
  {
    id: "pro",
    price: "999k",
    period: "Theo tháng",
    name: "Pro",
    description:
      "Giải pháp toàn diện cho chuỗi phòng trọ và ký túc xá quy mô lớn.",
    boxClass: "bg-[#fff4ed] text-rent-text",
    descClass: "text-rent-text-secondary",
    buttonText: "Chọn gói này",
    features: [
      { text: "Không giới hạn tin đăng", included: true, bold: true },
      { text: "Hiển thị trên bản đồ khu vực", included: true },
      { text: "Quản lý danh sách phòng", included: true },
      { text: "Nhắn tin trực tiếp với người thuê", included: true },
      { text: "Báo cáo lượt xem hàng tuần", included: true },
      { text: "Đẩy tin ưu tiên lên đầu trang", included: true },
      { text: "Gắn nhãn phòng xác thực", included: true },
      { text: "Quản lý nhiều chi nhánh", included: true },
      { text: "Thống kê theo thời gian thực", included: true },
      { text: "Hỗ trợ ưu tiên 24/7", included: true },
      { text: "Tư vấn chiến lược cho thuê", included: false },
      { text: "Tùy chỉnh tính năng sâu", included: false },
    ],
  },
  {
    id: "enterprise",
    price: "Liên hệ",
    period: "Tùy chỉnh theo nhu cầu",
    name: "Enterprise",
    description:
      "Thiết kế riêng cho doanh nghiệp quản lý bất động sản và đối tác lớn.",
    boxClass: "bg-slate-100 text-rent-text",
    descClass: "text-rent-text-secondary",
    buttonText: "Liên hệ tư vấn",
    features: [
      { text: "Không giới hạn tin đăng & tài khoản", included: true, bold: true },
      { text: "Hiển thị trên bản đồ khu vực", included: true },
      { text: "Quản lý danh sách phòng", included: true },
      { text: "Nhắn tin trực tiếp với người thuê", included: true },
      { text: "Báo cáo lượt xem hàng tuần", included: true },
      { text: "Đẩy tin ưu tiên lên đầu trang", included: true },
      { text: "Gắn nhãn phòng xác thực", included: true },
      { text: "Quản lý nhiều chi nhánh", included: true },
      { text: "Thống kê theo thời gian thực", included: true },
      { text: "Hỗ trợ ưu tiên 24/7", included: true },
      { text: "Tư vấn chiến lược cho thuê", included: true },
      { text: "Tùy chỉnh tính năng sâu", included: true },
    ],
  },
];

const Pricing = () => {
  return (
    <main className="relative overflow-hidden bg-white py-16 text-rent-text sm:py-20">
      {/* Subtle soft primary background glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[720px] bg-[radial-gradient(ellipse_65%_55%_at_50%_18%,rgba(0,82,204,0.12),rgba(255,255,255,0)_75%)]"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold tracking-[0.14em] text-rent-primary uppercase">
            Phí dịch vụ
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-rent-text sm:text-4xl">
            Bảng phí dịch vụ Rentify
          </h1>
        </div>

        {/* Cards grid */}
        <div className="mt-14 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
          {plans.map((plan) => (
            <article
              key={plan.id}
              className="flex flex-col rounded-[28px] bg-white p-2 shadow-[0_10px_35px_rgba(15,23,42,0.06)] ring-1 ring-zinc-100"
            >
              <div className="flex h-full flex-col rounded-[22px] border border-dashed border-zinc-200 px-6 py-7 sm:px-7">
                {/* Price */}
                <div>
                  <p className="text-4xl font-bold tracking-tight text-rent-text">
                    {plan.price}
                  </p>
                  <p className="mt-1.5 text-sm text-rent-text-secondary">{plan.period}</p>
                </div>

                {/* Plan summary box */}
                <div className={`mt-6 rounded-2xl p-5 ${plan.boxClass}`}>
                  <h2 className="text-xl font-bold">{plan.name}</h2>
                  <p className={`mt-2 text-sm leading-6 ${plan.descClass}`}>
                    {plan.description}
                  </p>
                </div>

                {/* Features */}
                <ul className="mt-7 space-y-3.5">
                  {plan.features.map((feature) => (
                    <li key={feature.text} className="flex items-start gap-3">
                      {feature.included ? (
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-rent-primary text-white">
                          <Check className="h-3 w-3 stroke-[3]" />
                        </span>
                      ) : (
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-200 text-slate-500">
                          <X className="h-3 w-3 stroke-[2.5]" />
                        </span>
                      )}
                      <span
                        className={`text-sm leading-5 ${
                          feature.included
                            ? feature.bold
                              ? "font-semibold text-rent-text"
                              : "text-rent-text"
                            : "text-rent-text-secondary"
                        }`}
                      >
                        {feature.text}
                      </span>
                    </li>
                  ))}
                </ul>

                {/* CTA button: enters from left, exits to right */}
                <PlanButton>{plan.buttonText}</PlanButton>
              </div>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
};

export default Pricing;