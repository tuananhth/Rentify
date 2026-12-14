
const AISection = () => {
  const items = [
    {
      title: "Tìm kiếm phòng",
      description: "Người thuê dễ dàng tìm kiếm và lựa chọn phòng phù hợp thông qua khu vực, mức giá, diện tích và các tiêu chí mong muốn.",
    },
    {
      title: "Quản lý phòng cho thuê",
      description: "Chủ trọ có thể đăng tin, cập nhật thông tin phòng, quản lý trạng thái cho thuê và theo dõi các yêu cầu đặt phòng.",
    },
    {
      title: "Kết nối trực tuyến",
      description: "Hỗ trợ người thuê và chủ trao đổi thông tin, nhắn tin trực tuyến và nhận thông báo về các hoạt động trên hệ thống.",
    },
  ];

  return (
    <section className="bg-rent-surface pt-0 pb-8 sm:pb-10 lg:pb-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded bg-rent-background px-5 py-8 sm:px-8 sm:py-10 lg:px-10">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-rent-text sm:text-3xl">
              Nền tảng tìm kiếm và kết nối phòng
            </h2>
            <div className="mx-auto mt-2 h-1 w-50 rounded-full bg-rent-primary" />
            <p className="mx-auto mt-4 max-w-5xl text-sm leading-6 text-rent-text-secondary">
              RENT mang đến giải pháp kết nối người tìm và chủ trên cùng
              một nền tảng, hỗ trợ tìm kiếm phòng, quản lý tin đăng,
              đặt phòng và trao đổi thông tin trực tuyến một cách thuận tiện.
            </p>
          </div>

          <div className="relative mx-auto mt-10">
            <div className="relative h-28 w-full">
              <svg
                className="absolute inset-0 h-full w-full"
                viewBox="0 0 1000 112"
                preserveAspectRatio="none"
              >
                <path
                  d="M500 25 H166 V112"
                  className="platform-line platform-line-left"
                />
                <path
                  d="M500 25 V112"
                  className="platform-line platform-line-center"
                />
                <path
                  d="M500 25 H834 V112"
                  className="platform-line platform-line-right"
                />

                <path
                  d="M500 25 H166 V112"
                  pathLength="1"
                  className="platform-flow platform-flow-left"
                />
                <path
                  d="M500 25 V112"
                  pathLength="1"
                  className="platform-flow platform-flow-center"
                />
                <path
                  d="M500 25 H834 V112"
                  pathLength="1"
                  className="platform-flow platform-flow-right"
                />
              </svg>

              <div className="absolute left-1/2 top-0 z-10 -translate-x-1/2 whitespace-nowrap rounded-lg bg-rent-primary px-8 py-4 text-sm font-bold text-white shadow-md">
                RENT PLATFORM
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-3 md:gap-6">
              {items.map((item, index) => (
                <div
                  key={index}
                  className="flex min-h-40 flex-col rounded-xs border border-rent-border bg-rent-surface p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="mb-3">
                    {index === 0 && (
                      <svg className="size-6 text-rent-primary" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="10.5" cy="10.5" r="6.5" />
                        <path d="m16 16 5 5M8 10.5h5M10.5 8v5" />
                      </svg>
                    )}

                    {index === 1 && (
                      <svg className="size-6 text-rent-primary" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M3 21h18M5 21V7l7-4 7 4v14" />
                        <path d="M9 21v-6h6v6M9 10h.01M15 10h.01" />
                      </svg>
                    )}

                    {index === 2 && (
                      <svg className="size-6 text-rent-primary" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z" />
                        <path d="M8 12h.01M12 12h.01M16 12h.01" />
                      </svg>
                    )}
                  </div>

                  <h3 className="mb-3 flex items-center gap-2 text-base font-semibold text-rent-text">
                    {item.title}
                    <span className="text-rent-primary">↗</span>
                  </h3>

                  <p className="text-sm leading-6 text-rent-text-secondary">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AISection;