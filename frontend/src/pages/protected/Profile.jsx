import { useEffect, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { useFormik } from "formik";
import * as Yup from "yup";
import {
  Camera,
  ChevronRight,
  Loader2,
  Mail,
  Pencil,
  Phone,
  Shield,
  User,
  X,
} from "lucide-react";
import { updateProfileApi } from "../../apis/userApi";
import { useInfo } from "../../hooks/useInfo";
import { useToast } from "../../hooks/useToast";

const ROLE_LABEL_MAP = {
  user: "Người thuê",
  host: "Chủ trọ",
  admin: "Quản trị viên",
};

const PROVIDER_LABEL_MAP = {
  GOOGLE: "Google",
  LOCAL: "Email & Mật khẩu",
};

const updateProfileSchema = Yup.object({
  userName: Yup.string()
    .trim()
    .min(3, "Tên người dùng phải có ít nhất 3 ký tự.")
    .max(50, "Tên người dùng không được vượt quá 50 ký tự.")
    .required("Vui lòng nhập tên người dùng."),
  phone: Yup.string()
    .trim()
    .test(
      "phone-format",
      "Số điện thoại phải gồm đúng 10 chữ số.",
      (value) => !value || /^[0-9]{10}$/.test(value)
    ),
});

const getInitials = (name = "") => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const Profile = () => {
  const { info, setInfo } = useInfo();
  const { handleShowToast } = useToast();

  const fileInputRef = useRef(null);
  const [openEdit, setOpenEdit] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);

  useEffect(() => {
    return () => {
      if (avatarPreview) URL.revokeObjectURL(avatarPreview);
    };
  }, [avatarPreview]);

  const resetAvatarSelection = () => {
    if (avatarPreview) URL.revokeObjectURL(avatarPreview);
    setAvatarPreview(null);
    setAvatarFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      userName: info?.userName || "",
      phone: info?.phone || "",
    },
    validationSchema: updateProfileSchema,
    onSubmit: async (values) => {
      const trimmedName = values.userName.trim();
      const trimmedPhone = values.phone.trim();
      const currentName = (info?.userName || "").trim();
      const currentPhone = (info?.phone || "").trim();

      const formData = new FormData();
      let hasChanges = false;

      if (trimmedName && trimmedName !== currentName) {
        formData.append("userName", trimmedName);
        hasChanges = true;
      }

      if (trimmedPhone && trimmedPhone !== currentPhone) {
        formData.append("phone", trimmedPhone);
        hasChanges = true;
      }

      if (avatarFile) {
        formData.append("avatar", avatarFile);
        hasChanges = true;
      }

      if (!hasChanges) {
        handleShowToast("Bạn chưa thay đổi thông tin nào.", "info");
        return;
      }

      setIsSubmitting(true);
      try {
        const res = await updateProfileApi(formData);
        if (res?.success) {
          setInfo((prev) => ({ ...prev, ...res.data }));
          handleShowToast(
            res.message || "Cập nhật thông tin thành công!",
            "success"
          );
          resetAvatarSelection();
          setOpenEdit(false);
        } else {
          handleShowToast(res?.message || "Cập nhật thất bại!", "error");
        }
      } catch (error) {
        console.error(error);
        handleShowToast(
          error?.response?.data?.message || error?.message || "Cập nhật thất bại!",
          "error"
        );
      } finally {
        setIsSubmitting(false);
      }
    },
  });

  const handleOpenChange = (nextOpen) => {
    setOpenEdit(nextOpen);
    if (nextOpen) {
      formik.resetForm({
        values: {
          userName: info?.userName || "",
          phone: info?.phone || "",
        },
      });
      resetAvatarSelection();
    } else {
      resetAvatarSelection();
    }
  };

  const handleAvatarChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      handleShowToast("Vui lòng chọn tệp hình ảnh hợp lệ.", "error");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      handleShowToast("Kích thước ảnh đại diện tối đa là 5MB.", "error");
      event.target.value = "";
      return;
    }

    if (avatarPreview) URL.revokeObjectURL(avatarPreview);
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const displayAvatar = avatarPreview || info?.avatar;
  const roleLabel = ROLE_LABEL_MAP[info?.role] || "Người thuê";
  const providerLabel =
    PROVIDER_LABEL_MAP[info?.provider] || "Email & Mật khẩu";

  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight text-zinc-950">
            Hồ sơ cá nhân
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Xem và cập nhật thông tin tài khoản của bạn
          </p>
        </div>

        <nav className="flex items-center gap-1.5 text-[13px] text-zinc-400">
          <span>Rentify</span>
          <ChevronRight className="size-3.5 text-zinc-300" />
          <span className="font-medium text-zinc-800">Hồ sơ cá nhân</span>
        </nav>
      </div>

      {/* Thông tin tài khoản */}
      <section className="rounded-2xl border border-zinc-200/80 bg-white p-5 sm:p-6">
        <div className="mb-6 flex flex-col gap-4 border-b border-zinc-100 pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            {info?.avatar ? (
              <img
                src={info.avatar}
                alt={info?.userName || "Avatar"}
                className="size-16 rounded-2xl border border-zinc-200 object-cover"
              />
            ) : (
              <div className="flex size-16 items-center justify-center rounded-2xl bg-rent-primary-light text-lg font-bold text-rent-primary">
                {getInitials(info?.userName)}
              </div>
            )}

            <div className="min-w-0">
              <h2 className="truncate text-lg font-bold text-zinc-950">
                {info?.userName || "Chưa có tên"}
              </h2>
              <p className="mt-0.5 truncate text-sm text-zinc-500">
                {info?.email || "—"}
              </p>
              <span className="mt-2 inline-flex items-center rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-700">
                {roleLabel}
              </span>
            </div>
          </div>

          <Dialog.Root open={openEdit} onOpenChange={handleOpenChange}>
            <Dialog.Trigger asChild>
              <button
                type="button"
                className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl bg-zinc-950 px-4 text-sm font-semibold text-white transition hover:bg-zinc-800"
              >
                <Pencil className="size-4" />
                Chỉnh sửa hồ sơ
              </button>
            </Dialog.Trigger>

            <Dialog.Portal>
              <Dialog.Overlay className="fixed inset-0 z-50 bg-zinc-950/40 backdrop-blur-[2px]" />
              <Dialog.Content
                aria-describedby={undefined}
                className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xl outline-none"
              >
                <div className="flex items-start justify-between gap-4">
                  <Dialog.Title className="text-lg font-bold text-zinc-950">
                    Cập nhật thông tin tài khoản
                  </Dialog.Title>

                  <Dialog.Close asChild>
                    <button
                      type="button"
                      aria-label="Đóng"
                      className="cursor-pointer rounded-full p-1.5 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700"
                    >
                      <X className="size-4" />
                    </button>
                  </Dialog.Close>
                </div>

                <form onSubmit={formik.handleSubmit} className="mt-6 space-y-5">
                  {/* Avatar uploader */}
                  <div className="flex items-center gap-4">
                    <div className="relative">
                      {displayAvatar ? (
                        <img
                          src={displayAvatar}
                          alt="Xem trước ảnh đại diện"
                          className="size-16 rounded-2xl border border-zinc-200 object-cover"
                        />
                      ) : (
                        <div className="flex size-16 items-center justify-center rounded-2xl bg-rent-primary-light text-lg font-bold text-rent-primary">
                          {getInitials(formik.values.userName || info?.userName)}
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        title="Chọn ảnh đại diện"
                        className="absolute -bottom-1.5 -right-1.5 flex size-7 cursor-pointer items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-700 shadow-xs transition hover:border-rent-primary hover:text-rent-primary"
                      >
                        <Camera className="size-3.5" />
                      </button>
                    </div>

                    <div className="space-y-1">
                      {avatarFile && (
                        <button
                          type="button"
                          onClick={resetAvatarSelection}
                          className="cursor-pointer text-xs font-medium text-zinc-500 transition hover:text-rose-600"
                        >
                          Hủy ảnh
                        </button>
                      )}
                      <p className="text-xs text-zinc-400">
                        Hỗ trợ JPG, PNG, WEBP. Tối đa 5MB.
                      </p>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleAvatarChange}
                        className="hidden"
                      />
                    </div>
                  </div>

                  {/* userName */}
                  <div>
                    <label
                      htmlFor="userName"
                      className="mb-1.5 block text-xs font-semibold text-zinc-700"
                    >
                      Tên người dùng
                    </label>
                    <input
                      id="userName"
                      name="userName"
                      type="text"
                      placeholder="Nhập tên người dùng"
                      value={formik.values.userName}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      className="h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50/70 px-3.5 text-sm text-zinc-900 placeholder:text-zinc-400 outline-none transition focus:border-rent-primary focus:bg-white focus:ring-2 focus:ring-rent-primary/15"
                    />
                    {formik.errors.userName && formik.touched.userName && (
                      <p className="mt-1.5 text-xs font-medium text-rent-error">
                        {formik.errors.userName}
                      </p>
                    )}
                  </div>

                  {/* phone */}
                  <div>
                    <label
                      htmlFor="phone"
                      className="mb-1.5 block text-xs font-semibold text-zinc-700"
                    >
                      Số điện thoại
                    </label>
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      placeholder="Nhập số điện thoại (10 chữ số)"
                      value={formik.values.phone}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      className="h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50/70 px-3.5 text-sm text-zinc-900 placeholder:text-zinc-400 outline-none transition focus:border-rent-primary focus:bg-white focus:ring-2 focus:ring-rent-primary/15"
                    />
                    {formik.errors.phone && formik.touched.phone && (
                      <p className="mt-1.5 text-xs font-medium text-rent-error">
                        {formik.errors.phone}
                      </p>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-end gap-2.5 pt-2">
                    <Dialog.Close asChild>
                      <button
                        type="button"
                        disabled={isSubmitting}
                        className="h-10 cursor-pointer rounded-xl border border-zinc-200 bg-white px-4 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        Hủy
                      </button>
                    </Dialog.Close>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl bg-zinc-950 px-5 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isSubmitting && (
                        <Loader2 className="size-4 animate-spin" />
                      )}
                      {isSubmitting ? "Đang lưu..." : "Lưu thay đổi"}
                    </button>
                  </div>
                </form>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-zinc-100 bg-zinc-50/70 p-4">
            <p className="flex items-center gap-1.5 text-xs font-medium text-zinc-500">
              <User className="size-3.5" />
              Tên người dùng
            </p>
            <p className="mt-1.5 text-sm font-semibold text-zinc-900">
              {info?.userName || "—"}
            </p>
          </div>

          <div className="rounded-xl border border-zinc-100 bg-zinc-50/70 p-4">
            <p className="flex items-center gap-1.5 text-xs font-medium text-zinc-500">
              <Mail className="size-3.5" />
              Email
            </p>
            <p className="mt-1.5 truncate text-sm font-semibold text-zinc-900">
              {info?.email || "—"}
            </p>
          </div>

          <div className="rounded-xl border border-zinc-100 bg-zinc-50/70 p-4">
            <p className="flex items-center gap-1.5 text-xs font-medium text-zinc-500">
              <Phone className="size-3.5" />
              Số điện thoại
            </p>
            <p className="mt-1.5 text-sm font-semibold text-zinc-900">
              {info?.phone || "Chưa cập nhật"}
            </p>
          </div>

          <div className="rounded-xl border border-zinc-100 bg-zinc-50/70 p-4">
            <p className="flex items-center gap-1.5 text-xs font-medium text-zinc-500">
              <Shield className="size-3.5" />
              Phương thức đăng nhập
            </p>
            <p className="mt-1.5 text-sm font-semibold text-zinc-900">
              {providerLabel}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Profile;