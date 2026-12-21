const SystemOverview = () => {
  const steps = [
    {
      title: "Bước 1: Tìm kiếm phòng trọ",
      description:"Khám phá phòng trọ, ký túc xá và căn hộ phù hợp với nhu cầu.",
    },
    {
      title: "Bước 2: Kết nối với chủ trọ",
      description: "Trao đổi trực tiếp với chủ trọ thông qua hệ thống nhắn tin.",
    },
    {
      title: "Bước 3: Lựa chọn nơi ở phù hợp",
      description: "Xem thông tin, lưu tin yêu thích và chọn không gian sống phù hợp.",
    },
  ];

  return (
    <section className="bg-white py-10 md:py-12">
      <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 md:px-6 lg:grid-cols-2 lg:gap-12">
        <div>
          <h2 className="mb-7 text-xl font-bold text-slate-800 md:text-2xl">
            Tổng quan về hệ thống
          </h2>

          <div className="space-y-6">
            {steps.map((step, index) => (
              <div key={index} className="flex items-start gap-3">
                <div className="shrink-0 text-rent-primary">
                  {index === 0 ? (
                    <svg viewBox="0 0 32 32" fill="none" className="h-7 w-7">
                      <rect x="3" y="3" width="26" height="26" rx="7" stroke="currentColor" strokeWidth="1.5" />
                      <rect x="9" y="9" width="14" height="14" rx="2" stroke="currentColor" strokeWidth="1.5" />
                      <path d="M12 13H20M12 17H20M12 20H17" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                    </svg>
                  ) : index === 1 ? (
                    <svg viewBox="0 0 32 32" fill="none" className="h-7 w-7">
                      <rect x="3" y="3" width="26" height="26" rx="7" stroke="currentColor" strokeWidth="1.5" />
                      <path d="M9 11.5C9 10.67 9.67 10 10.5 10H21.5C22.33 10 23 10.67 23 11.5V19C23 19.83 22.33 20.5 21.5 20.5H15L10 24V20.5H10.5C9.67 20.5 9 19.83 9 19V11.5Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
                      <path d="M13 14H19M13 17H17" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 32 32" fill="none" className="h-7 w-7">
                      <rect x="3" y="3" width="26" height="26" rx="7" stroke="currentColor" strokeWidth="1.5" />
                      <path d="M8.5 15L16 9L23.5 15V23H8.5V15Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
                      <path d="M13 23V17H19V23" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
                    </svg>
                  )}
                </div>

                <div>
                  <div className="mb-1 flex flex-wrap items-center gap-2">
                    <h3 className="text-xs font-bold text-slate-800 md:text-sm">
                      {step.title}
                    </h3>

                    <span className="rounded-full bg-rent-primary-light px-2 py-0.5 text-[9px] text-rent-primary">
                      5 phút
                    </span>
                  </div>

                  <p className="text-xs leading-5 text-slate-500">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-center lg:justify-end">
          <img
            src="/images/overview.png"
            alt="Tổng quan quy trình hoạt động RENTIFY"
            className="h-auto w-full max-w-lg object-contain"
          />
        </div>
      </div>
    </section>
  );
};

export default SystemOverview;