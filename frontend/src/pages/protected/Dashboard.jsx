import { Link } from "react-router-dom";
import { useInfo } from "../../hooks/useInfo";

const QuickActionLink = ({ to, label }) => (
  <Link
    to={to}
    className="flex items-center justify-between px-4 py-2.5 text-sm font-medium text-rent-text transition-colors hover:bg-rent-primary-light hover:text-rent-primary"
  >
    <span>{label}</span>
    <svg xmlns="http://www.w3.org/2000/svg" className="size-4 text-rent-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
      <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
    </svg>
  </Link>
);

const Dashboard = () => {
  const { info } = useInfo();
  const isLandlord = info?.role === "landlord";

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      {/* Left column (2/3) */}
      <div className="flex flex-col gap-4 lg:col-span-8">
        {/* Activity Chart Card */}
        <section className="overflow-hidden rounded-lg border border-rent-border bg-white shadow-xs">
          <div className="flex items-center gap-2 bg-rent-primary px-4 py-2.5 text-sm font-semibold text-white">
            <svg xmlns="http://www.w3.org/2000/svg" className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18 9 11.25l4.306 4.306a11.95 11.95 0 0 1 5.814-5.518l2.74-1.22m0 0-5.94-2.281m5.94 2.28-2.28 5.941" />
            </svg>
            <span>Hoạt động sử dụng (Tổng quan)</span>
          </div>

          <div className="flex min-h-60 items-center justify-center p-4 text-sm text-rent-muted">
            Chưa có dữ liệu
          </div>
        </section>

        {/* Breakdown Bars Card */}
        <section className="overflow-hidden rounded-lg border border-rent-border bg-white shadow-xs">
          <div className="flex items-center gap-2 bg-rent-primary px-4 py-2.5 text-sm font-semibold text-white">
            <svg xmlns="http://www.w3.org/2000/svg" className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125Z" />
            </svg>
            <span>Tương tác theo từng chức năng</span>
          </div>

          <div className="flex min-h-48 items-center justify-center p-4 text-sm text-rent-muted">
            Chưa có dữ liệu
          </div>
        </section>
      </div>

      {/* Right column (1/3) */}
      <div className="flex flex-col gap-4 lg:col-span-4">
        {/* 2x2 Summary Stats */}
        <section className="overflow-hidden rounded-lg border border-rent-border bg-white shadow-xs">
          <div className="flex items-center gap-2 bg-rent-primary px-4 py-2.5 text-sm font-semibold text-white">
            <svg xmlns="http://www.w3.org/2000/svg" className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 14.25v2.25m3-4.5v4.5m3-6.75v6.75m3-9v9M6 20.25h12A2.25 2.25 0 0 0 20.25 18V6A2.25 2.25 0 0 0 18 3.75H6A2.25 2.25 0 0 0 3.75 6v12A2.25 2.25 0 0 0 6 20.25Z" />
            </svg>
            <span>Thống kê nhanh</span>
          </div>

          <div className="grid grid-cols-2 divide-x divide-y divide-rent-border">
            <div className="p-4 text-center">
              <p className="text-xl font-bold text-rent-text">0</p>
              <p className="mt-0.5 text-xs text-rent-text-secondary">
                Phòng yêu thích
              </p>
            </div>
            <div className="p-4 text-center">
              <p className="text-xl font-bold text-rent-text">0</p>
              <p className="mt-0.5 text-xs text-rent-text-secondary">
                Lịch hẹn đặt phòng
              </p>
            </div>
            <div className="p-4 text-center">
              <p className="text-xl font-bold text-rent-text">0</p>
              <p className="mt-0.5 text-xs text-rent-text-secondary">
                Tin nhắn mới
              </p>
            </div>
            <div className="p-4 text-center">
              <p className="text-xl font-bold text-rent-text">0</p>
              <p className="mt-0.5 text-xs text-rent-text-secondary">
                Thông báo chưa đọc
              </p>
            </div>
          </div>
        </section>

        {/* Account Info & Status */}
        <section className="overflow-hidden rounded-lg border border-rent-border bg-white shadow-xs">
          <div className="flex items-center justify-between bg-rent-primary px-4 py-2.5 text-sm font-semibold text-white">
            <div className="flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
              </svg>
              <span>Thông tin tài khoản</span>
            </div>
            <span className="rounded bg-white/20 px-2 py-0.5 text-xs font-medium">
              {isLandlord ? "Chủ trọ" : "Người dùng"}
            </span>
          </div>

          <div className="space-y-2.5 p-4 text-xs text-rent-text-secondary">
            <div className="flex items-center gap-2">
              <span className="text-rent-success">✓</span>
              <span>
                Tên hiển thị:{" "}
                <strong className="text-rent-text">
                  {info?.userName || "Chưa cập nhật"}
                </strong>
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-rent-success">✓</span>
              <span>
                Email:{" "}
                <strong className="text-rent-text">
                  {info?.email || "Chưa cập nhật"}
                </strong>
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-rent-success">✓</span>
              <span>
                Số điện thoại:{" "}
                <strong className="text-rent-text">
                  {info?.phone || "Chưa cập nhật"}
                </strong>
              </span>
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-rent-border pt-3">
              <span>Vai trò hệ thống</span>
              <span className="rounded-full bg-rent-primary px-2.5 py-0.5 text-xs font-semibold text-white">
                {info?.role || "user"}
              </span>
            </div>
          </div>
        </section>

        {/* Quick Navigation */}
        <section className="overflow-hidden rounded-lg border border-rent-border bg-white shadow-xs">
          <div className="flex items-center gap-2 bg-rent-primary px-4 py-2.5 text-sm font-semibold text-white">
            <svg xmlns="http://www.w3.org/2000/svg" className="size-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 0 1 6 3.75h2.25A2.25 2.25 0 0 1 10.5 6v2.25a2.25 2.25 0 0 1-2.25 2.25H6a2.25 2.25 0 0 1-2.25-2.25V6ZM3.75 15.75A2.25 2.25 0 0 1 6 13.5h2.25a2.25 2.25 0 0 1 2.25 2.25V18a2.25 2.25 0 0 1-2.25 2.25H6A2.25 2.25 0 0 1 3.75 18v-2.25ZM13.5 6a2.25 2.25 0 0 1 2.25-2.25H18A2.25 2.25 0 0 1 20.25 6v2.25A2.25 2.25 0 0 1 18 10.5h-2.25a2.25 2.25 0 0 1-2.25-2.25V6ZM13.5 15.75a2.25 2.25 0 0 1 2.25-2.25H18a2.25 2.25 0 0 1 2.25 2.25V18A2.25 2.25 0 0 1 18 20.25h-2.25A2.25 2.25 0 0 1 13.5 18v-2.25Z" />
            </svg>
            <span>Truy cập nhanh</span>
          </div>

          <div className="divide-y divide-rent-border">
            <QuickActionLink to="/profile" label="Hồ sơ cá nhân" />
            <QuickActionLink to="/favorites" label="Phòng yêu thích" />
            <QuickActionLink to="/bookings" label="Đặt phòng" />
            <QuickActionLink to="/chat" label="Tin nhắn" />
            <QuickActionLink to="/notifications" label="Thông báo" />
            {isLandlord && <QuickActionLink to="/landlord/rooms" label="Phòng của tôi" />}
          </div>
        </section>
      </div>
    </div>
  );
};

export default Dashboard;