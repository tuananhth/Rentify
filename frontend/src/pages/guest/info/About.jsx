
import { Link } from 'react-router-dom';

const About = () => {
  return (
    <div className="min-h-screen bg-rent-background">
      <section className="bg-rent-primary">
        <div className="mx-auto max-w-7xl px-4 py-16 md:px-6 lg:py-20">
          <div className="text-rent-white">
            <span className="text-sm font-semibold uppercase tracking-wider text-white/80">
              Giới thiệu về RENT
            </span>

            <h1 className="mt-4 text-4xl font-extrabold leading-tight sm:text-4xl">
              Tìm nơi ở phù hợp, bắt đầu cuộc sống mới.
            </h1>

            <p className="mt-5 leading-7 text-white/80">
              RENT là nền tảng kết nối người có nhu cầu thuê phòng với chủ trọ,
              giúp việc tìm kiếm phòng trọ và ký túc xá trở nên dễ dàng,
              nhanh chóng và thuận tiện hơn.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 md:px-6">
        <div>
          <h2 className="text-3xl font-extrabold text-rent-text">
            Về chúng tôi
          </h2>

          <p className="mt-5 leading-8 text-rent-text-secondary">
            RENT được xây dựng nhằm giải quyết những khó khăn trong quá trình
            tìm kiếm và cho thuê chỗ ở. Nền tảng cung cấp thông tin phòng trọ,
            ký túc xá giúp người thuê dễ dàng tìm kiếm và lựa chọn nơi ở
            phù hợp với nhu cầu.
          </p>

          <p className="mt-4 leading-8 text-rent-text-secondary">
            Đồng thời, RENT hỗ trợ chủ trọ đăng tải thông tin cho thuê
            và kết nối với người có nhu cầu một cách thuận tiện.
          </p>
        </div>
      </section>

      <section className="bg-rent-surface py-16">
        <div className="mx-auto max-w-7xl px-4 text-center md:px-6">
          <h2 className="text-3xl font-extrabold text-rent-text">
            Sứ mệnh của RENT
          </h2>

          <p className="mx-auto mt-5 max-w-3xl leading-8 text-rent-text-secondary">
            Mang đến nền tảng tìm kiếm và cho thuê chỗ ở tiện lợi,
            minh bạch và hiệu quả. Giúp người thuê dễ dàng tìm được
            nơi ở phù hợp, đồng thời hỗ trợ chủ trọ quản lý và đăng tin
            cho thuê thuận tiện hơn.
          </p>
        </div>
      </section>

      <section className="bg-rent-primary px-4 py-14 text-center">
        <h2 className="text-2xl font-extrabold text-white sm:text-3xl">
          Tìm kiếm nơi ở phù hợp cùng RENT
        </h2>

        <p className="mt-4 text-sm text-white/80">
          Khám phá phòng trọ và ký túc xá ngay hôm nay.
        </p>

        <Link to="/rooms"
          className="mt-7 inline-flex rounded-xs bg-white px-6 py-3 text-sm font-bold text-rent-primary transition hover:bg-gray-100">
          Tìm phòng ngay
        </Link>
      </section>
    </div>
  );
};

export default About;