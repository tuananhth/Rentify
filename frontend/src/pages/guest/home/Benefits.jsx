const Benefits = () => {
  const items = [
    {
      image: "/images/search-page.jpg",
      title: "Dễ dàng tìm kiếm",
      description: "Tìm kiếm phòng trọ phù hợp với khu vực, ngân sách và nhu cầu của bạn một cách nhanh chóng.",
    },
    {
      image: "/images/connection.jpg",
      title: "Nhanh chóng",
      description: "Liên hệ trực tiếp với chủ trọ, trao đổi thông tin và nhanh chóng tìm được nơi ở phù hợp.",
    },
    {
      image: "/images/collaboration.jpg",
      title: "Thông tin minh bạch",
      description: "Cung cấp hình ảnh, thông tin phòng trọ và tiện ích rõ ràng giúp bạn dễ dàng lựa chọn.",
    },
  ];

  return (
    <section className="pt-0 pb-8 sm:pb-10 lg:pb-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 text-center sm:mb-8">
          <h2 className="text-2xl font-bold text-rent-text sm:text-3xl">
            Trải nghiệm tối ưu
          </h2>
          <div className="mx-auto mt-2 h-1 w-40 rounded-full bg-rent-primary" />
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3 md:gap-6 lg:gap-8">
          {items.map((item, index) => (
            <div key={index} className="mx-auto flex w-full max-w-md flex-col items-center text-center md:max-w-none">
              <div className="h-52 w-full overflow-hidden rounded bg-rent-secondary md:h-44 lg:h-56">
                <img
                  src={item.image}
                  alt={item.title}
                  className="h-full w-full object-cover"
                />
              </div>
              <h3 className="mt-2 text-lg font-bold text-rent-text">
                {item.title}
              </h3>
              <p className="mt-0.5 max-w-sm text-sm leading-6 text-rent-text-secondary">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Benefits