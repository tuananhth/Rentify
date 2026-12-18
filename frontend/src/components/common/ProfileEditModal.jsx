import { useEffect, useState } from "react";
import { useInfo } from "../../hooks/useInfo";
import { useToast } from "../../hooks/useToast";
import { updateProfileApi } from "../../apis/userApi";
import { updateProfileValidation } from "../../validations/profileValidation";

const ProfileEditModal = ({ isOpen, onClose }) => {
  const { info, setInfo } = useInfo();
  const { handleShowToast } = useToast();

  const [userName, setUserName] = useState(info?.userName || "");
  const [phone, setPhone] = useState(info?.phone || "");
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isOpen) {
      setUserName(info?.userName || "");
      setPhone(info?.phone || "");
      setErrors({});
    }
  }, [isOpen, info]);

  if (!isOpen) return null;

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      await updateProfileValidation.validate({ userName, phone }, { abortEarly: false });
      setErrors({});
    } catch (validationError) {
      const nextErrors = {};
      validationError.inner?.forEach((err) => {
        if (err.path && !nextErrors[err.path]) nextErrors[err.path] = err.message;
      });
      setErrors(nextErrors);
      return;
    }

    const trimmedName = userName.trim();
    const trimmedPhone = phone.trim();
    const formData = new FormData();

    if (trimmedName && trimmedName !== info?.userName) formData.append("userName", trimmedName);
    if (trimmedPhone !== (info?.phone || "")) formData.append("phone", trimmedPhone);

    if ([...formData.keys()].length === 0) {
      handleShowToast("Thông tin chưa có thay đổi nào.", "error");
      return;
    }

    setSubmitting(true);

    try {
      const res = await updateProfileApi(formData);

      if (res.success) {
        setInfo(res.data);
        handleShowToast(res.message || "Cập nhật thông tin thành công!", "success");
        onClose();
      } else {
        handleShowToast(res.message || "Cập nhật thông tin thất bại!", "error");
      }
    } catch (error) {
      handleShowToast(error?.response?.data?.message || error?.message || "Cập nhật thông tin thất bại!", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4" onClick={onClose}>
      <div className="w-full max-w-md rounded-lg bg-white p-5 shadow-lg sm:p-6" onClick={(event) => event.stopPropagation()}>
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">Chỉnh sửa hồ sơ</h2>
          <button type="button" onClick={onClose} disabled={submitting} className="flex size-8 cursor-pointer items-center justify-center rounded-full text-gray-500 hover:bg-gray-100 disabled:opacity-50">
            <svg xmlns="http://www.w3.org/2000/svg" className="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="userName" className="mb-1 block text-sm font-medium text-gray-700">Họ và tên</label>
            <input id="userName" type="text" value={userName} onChange={(e) => setUserName(e.target.value)} placeholder="Nhập họ và tên" className="w-full rounded-md border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-rent-primary" />
            {errors.userName && <p className="mt-1 text-xs text-red-500">{errors.userName}</p>}
          </div>

          <div>
            <label htmlFor="email" className="mb-1 block text-sm font-medium text-gray-700">Email</label>
            <input id="email" type="email" value={info?.email || ""} disabled className="w-full cursor-not-allowed rounded-md border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm text-gray-500" />
          </div>

          <div>
            <label htmlFor="phone" className="mb-1 block text-sm font-medium text-gray-700">Số điện thoại</label>
            <input id="phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Nhập số điện thoại" className="w-full rounded-md border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-rent-primary" />
            {errors.phone && <p className="mt-1 text-xs text-red-500">{errors.phone}</p>}
          </div>

          <div className="flex justify-end gap-2 pt-3">
            <button type="button" onClick={onClose} disabled={submitting} className="cursor-pointer rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 disabled:opacity-50">Hủy</button>
            <button type="submit" disabled={submitting} className="cursor-pointer rounded-md bg-rent-primary px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-60">
              {submitting ? "Đang cập nhật..." : "Lưu thay đổi"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProfileEditModal;