import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useInfo } from "../../hooks/useInfo";
import { useToast } from "../../hooks/useToast";
import { updateProfileApi } from "../../apis/userApi";
import { updateProfileValidation } from "../../validations/profileValidation";

const Profile = () => {
  const { info, setInfo } = useInfo();
  const { handleShowToast } = useToast();
  const fileInputRef = useRef(null);

  const [userName, setUserName] = useState(info?.userName || "");
  const [phone, setPhone] = useState(info?.phone || "");
  const [avatarPreview, setAvatarPreview] = useState(info?.avatar || "");
  const [avatarUploaded, setAvatarUploaded] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  const initial = info?.userName?.trim()?.charAt(0)?.toUpperCase() || "U";

  const handleAvatarChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const previewUrl = URL.createObjectURL(file);
    setAvatarPreview(previewUrl);
    setAvatarUploaded(false);
    setUploadingAvatar(true);

    try {
      const formData = new FormData();
      formData.append("avatar", file);
      const res = await updateProfileApi(formData);

      if (res.success) {
        setInfo(res.data);
        setAvatarPreview(res.data?.avatar || previewUrl);
        setAvatarUploaded(true);
        handleShowToast(
          res.message || "Cập nhật ảnh đại diện thành công!",
          "success",
        );
      } else {
        setAvatarPreview(info?.avatar || "");
        handleShowToast(
          res.message || "Cập nhật ảnh đại diện thất bại!",
          "error",
        );
      }
    } catch (error) {
      setAvatarPreview(info?.avatar || "");
      handleShowToast(
        error?.message ||
          error?.response?.data?.message ||
          "Cập nhật ảnh đại diện thất bại!",
        "error",
      );
    } finally {
      setUploadingAvatar(false);
      event.target.value = "";
    }
  };

  const validateForm = async () => {
    try {
      await updateProfileValidation.validate(
        { userName, phone },
        { abortEarly: false },
      );
      setErrors({});
      return true;
    } catch (validationError) {
      const nextErrors = {};
      validationError.inner?.forEach((err) => {
        if (err.path && !nextErrors[err.path]) {
          nextErrors[err.path] = err.message;
        }
      });
      setErrors(nextErrors);
      return false;
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!(await validateForm())) return;

    const formData = new FormData();
    const trimmedName = userName.trim();
    const trimmedPhone = phone.trim();

    if (trimmedName && trimmedName !== info?.userName) {
      formData.append("userName", trimmedName);
    }
    if (trimmedPhone && trimmedPhone !== (info?.phone || "")) {
      formData.append("phone", trimmedPhone);
    }

    if ([...formData.keys()].length === 0) {
      handleShowToast("Thông tin chưa có thay đổi nào.", "error");
      return;
    }

    setSubmitting(true);
    try {
      const res = await updateProfileApi(formData);
      if (res.success) {
        setInfo(res.data);
        setUserName(res.data?.userName || trimmedName);
        setPhone(res.data?.phone || "");
        handleShowToast(
          res.message || "Cập nhật thông tin thành công!",
          "success",
        );
      } else {
        handleShowToast(res.message || "Cập nhật thông tin thất bại!", "error");
      }
    } catch (error) {
      handleShowToast(
        error?.message ||
          error?.response?.data?.message ||
          "Cập nhật thông tin thất bại!",
        "error",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 px-4 pb-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl overflow-hidden rounded-b-lg border-x border-b border-rent-border bg-white shadow-xs">
        {/* Top Logo Bar */}
        <header className="border-b border-rent-border bg-white px-6 py-4 sm:px-8">
          <Link to="/" className="inline-flex shrink-0 items-center">
            <span className="text-lg font-extrabold tracking-tight text-rent-primary lg:text-xl">
              RENT HOUSE
            </span>
          </Link>
        </header>

        {/* Gray Breadcrumb Bar */}
        <div className="border-b border-rent-border bg-slate-100 px-6 py-3 sm:px-8">
          <nav className="flex items-center gap-2 text-xs leading-none font-medium text-rent-text-secondary">
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-1.5 transition-colors hover:text-rent-primary"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="size-3.5 shrink-0"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M11.47 3.841a.75.75 0 0 1 1.06 0l8.69 8.69a.75.75 0 1 0 1.06-1.061l-8.689-8.69a2.25 2.25 0 0 0-3.182 0l-8.69 8.69a.75.75 0 1 0 1.061 1.06l8.69-8.689Z" />
                <path d="m12 5.432 8.159 8.159c.03.03.06.058.091.086v6.198c0 1.035-.84 1.875-1.875 1.875H15a.75.75 0 0 1-.75-.75v-4.5a.75.75 0 0 0-.75-.75h-3a.75.75 0 0 0-.75.75V21a.75.75 0 0 1-.75.75H5.625a1.875 1.875 0 0 1-1.875-1.875v-6.198a2.29 2.29 0 0 0 .091-.086L12 5.432Z" />
              </svg>
              <span>Tổng quan</span>
            </Link>
            <span className="text-slate-400">/</span>
            <span className="text-rent-text">Hồ sơ cá nhân</span>
          </nav>
        </div>

        {/* Main 2-Column Content */}
        <div className="grid grid-cols-1 gap-6 bg-white p-6 sm:p-8 lg:grid-cols-12">
          {/* Left: Avatar Card */}
          <section className="rounded-lg border border-rent-border bg-white p-5 shadow-xs lg:col-span-5">
            <h2 className="mb-4 text-sm font-medium text-rent-text">
              Ảnh đại diện
            </h2>

            <div className="flex flex-col items-center justify-center rounded-md border border-rent-border px-6 py-10 text-center">
              {avatarPreview ? (
                <img
                  src={avatarPreview}
                  alt={info?.userName || "Avatar"}
                  className="mb-4 size-28 rounded-full border border-rent-border object-cover shadow-xs"
                />
              ) : (
                <div className="mb-4 flex size-28 items-center justify-center rounded-full border border-rent-border bg-slate-100 text-3xl font-bold text-rent-primary">
                  {initial}
                </div>
              )}

              <p className="text-sm font-medium text-rent-text">
                Tải lên / Thay đổi ảnh đại diện của bạn
              </p>

              {avatarUploaded && (
                <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-rent-success">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="size-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
                    />
                  </svg>
                  <span>Tải ảnh lên thành công</span>
                </p>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                className="hidden"
              />

              <button
                type="button"
                disabled={uploadingAvatar}
                onClick={() => fileInputRef.current?.click()}
                className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded bg-rent-primary px-4 py-2 text-xs font-semibold tracking-wide text-white uppercase shadow-xs transition-colors hover:bg-rent-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="size-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 16.5V9.75m0 0 3 3m-3-3-3 3M6.75 19.5a4.5 4.5 0 0 1-1.41-8.775 5.25 5.25 0 0 1 10.233-2.33 3 3 0 0 1 3.758 3.848A3.752 3.752 0 0 1 18 19.5H6.75Z"
                  />
                </svg>
                <span>
                  {uploadingAvatar ? "Đang tải lên..." : "Tải ảnh đại diện"}
                </span>
              </button>
            </div>
          </section>

          {/* Right: Personal Info Form Card */}
          <section className="rounded-lg border border-rent-border bg-white p-5 shadow-xs lg:col-span-7">
            <h2 className="mb-5 flex items-center gap-2 text-sm font-medium text-rent-text">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="size-4 text-rent-text-secondary"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M21.731 2.269a2.625 2.625 0 0 0-3.712 0l-1.157 1.157 3.712 3.712 1.157-1.157a2.625 2.625 0 0 0 0-3.712ZM19.513 8.199l-3.712-3.712-12.15 12.15a5.25 5.25 0 0 0-1.32 2.214l-.8 2.685a.75.75 0 0 0 .933.933l2.685-.8a5.25 5.25 0 0 0 2.214-1.32L19.513 8.2Z" />
              </svg>
              <span>Thay đổi thông tin cá nhân</span>
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Họ tên */}
              <div>
                <div className="relative">
                  <label
                    htmlFor="userName"
                    className="absolute -top-2 left-3 bg-white px-1 text-xs text-rent-text-secondary"
                  >
                    Họ tên
                  </label>
                  <input
                    id="userName"
                    type="text"
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    placeholder="Nhập họ tên"
                    className="w-full rounded border border-rent-border px-3.5 py-2.5 text-sm text-rent-text transition-colors focus:border-rent-primary focus:outline-none"
                  />
                </div>
                {errors.userName && (
                  <p className="mt-1 text-xs text-rent-error">
                    {errors.userName}
                  </p>
                )}
              </div>

              {/* Email (read-only) */}
              <div className="relative">
                <label
                  htmlFor="email"
                  className="absolute -top-2 left-3 bg-white px-1 text-xs text-rent-text-secondary"
                >
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  value={info?.email || ""}
                  disabled
                  className="w-full cursor-not-allowed rounded border border-rent-border bg-slate-50 px-3.5 py-2.5 text-sm text-rent-text-secondary"
                />
              </div>

              {/* Số điện thoại */}
              <div>
                <div className="relative">
                  <label
                    htmlFor="phone"
                    className="absolute -top-2 left-3 bg-white px-1 text-xs text-rent-text-secondary"
                  >
                    Số điện thoại
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Nhập số điện thoại (10 chữ số)"
                    className="w-full rounded border border-rent-border px-3.5 py-2.5 text-sm text-rent-text transition-colors focus:border-rent-primary focus:outline-none"
                  />
                </div>
                {errors.phone && (
                  <p className="mt-1 text-xs text-rent-error">{errors.phone}</p>
                )}
              </div>

              {/* Vai trò & Phương thức đăng nhập */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="relative">
                  <label
                    htmlFor="role"
                    className="absolute -top-2 left-3 bg-white px-1 text-xs text-rent-text-secondary"
                  >
                    Vai trò
                  </label>
                  <input
                    id="role"
                    type="text"
                    value={
                      info?.role === "admin"
                        ? "Quản trị viên"
                        : info?.role === "landlord"
                          ? "Chủ trọ"
                          : "Người dùng"
                    }
                    disabled
                    className="w-full cursor-not-allowed rounded border border-rent-border bg-slate-50 px-3.5 py-2.5 text-sm text-rent-text-secondary"
                  />
                </div>

                <div className="relative">
                  <label
                    htmlFor="provider"
                    className="absolute -top-2 left-3 bg-white px-1 text-xs text-rent-text-secondary"
                  >
                    Phương thức đăng nhập
                  </label>
                  <input
                    id="provider"
                    type="text"
                    value={
                      info?.provider === "GOOGLE"
                        ? "Google"
                        : "Tài khoản nội bộ"
                    }
                    disabled
                    className="w-full cursor-not-allowed rounded border border-rent-border bg-slate-50 px-3.5 py-2.5 text-sm text-rent-text-secondary"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full cursor-pointer rounded bg-red-600 px-4 py-2.5 text-xs font-semibold tracking-wider text-white uppercase shadow-xs transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? "Đang cập nhật..." : "Thay đổi thông tin"}
              </button>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
};

export default Profile;
