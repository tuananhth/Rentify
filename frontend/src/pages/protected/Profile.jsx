import { useInfo } from "../../hooks/useInfo";

const Profile = () => {
  const { info } = useInfo();

  return (
    <section className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="text-2xl font-bold text-rent-text">Hồ sơ cá nhân</h1>
      <p className="mt-1 text-sm text-rent-text-secondary">
        Quản lý thông tin tài khoản của bạn.
      </p>

      <div className="mt-6 rounded-xl border border-gray-200 p-6 shadow-sm">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-xs font-medium uppercase text-rent-text-secondary">
              Tên người dùng
            </p>
            <p className="mt-1 text-sm font-medium text-rent-text">
              {info?.userName || "Chưa cập nhật"}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase text-rent-text-secondary">
              Email
            </p>
            <p className="mt-1 text-sm font-medium text-rent-text">
              {info?.email || "Chưa cập nhật"}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase text-rent-text-secondary">
              Số điện thoại
            </p>
            <p className="mt-1 text-sm font-medium text-rent-text">
              {info?.phone || "Chưa cập nhật"}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase text-rent-text-secondary">
              Vai trò
            </p>
            <p className="mt-1 text-sm font-medium text-rent-text">
              {info?.role || "user"}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Profile;
