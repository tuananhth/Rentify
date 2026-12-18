import { useEffect, useRef, useState } from "react";
import { useInfo } from "../../hooks/useInfo";
import { useToast } from "../../hooks/useToast";
import { updateProfileApi } from "../../apis/userApi";

const AvatarModal = ({ isOpen, onClose }) => {
  const { info, setInfo } = useInfo();
  const { handleShowToast } = useToast();
  const inputRef = useRef(null);

  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState("");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const displayName = info?.userName || info?.fullName || info?.email || "";

  const initials = displayName.slice(0, 2).toUpperCase() || "RH";

  useEffect(() => {
    if (!isOpen) {
      setAvatarFile(null);
      setAvatarPreview("");
      setError("");
    }
  }, [isOpen]);

  useEffect(() => {
    return () => {
      if (avatarPreview) {
        URL.revokeObjectURL(avatarPreview);
      }
    };
  }, [avatarPreview]);

  if (!isOpen) return null;

  const handleAvatarChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Vui lòng chọn một tệp hình ảnh.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Dung lượng ảnh không được vượt quá 5MB.");
      event.target.value = "";
      return;
    }

    setError("");
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const handleUpdate = async () => {
    if (!avatarFile || uploading) return;

    const formData = new FormData();
    formData.append("avatar", avatarFile);

    setUploading(true);

    try {
      const res = await updateProfileApi(formData);

      if (res.success) {
        setInfo(res.data);
        handleShowToast(
          res.message || "Cập nhật ảnh đại diện thành công!",
          "success",
        );
        onClose();
      } else {
        handleShowToast(
          res.message || "Cập nhật ảnh đại diện thất bại!",
          "error",
        );
      }
    } catch (error) {
      handleShowToast(
        error?.response?.data?.message ||
          error?.message ||
          "Cập nhật ảnh đại diện thất bại!",
        "error",
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 px-4"
      onClick={uploading ? undefined : onClose}
    >
      <div
        className="w-full max-w-md rounded-lg bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
          <h2 className="text-base font-semibold text-gray-800">
            Cập nhật ảnh đại diện
          </h2>

          <button
            type="button"
            onClick={onClose}
            disabled={uploading}
            className="text-xl text-gray-400 hover:text-gray-700 disabled:opacity-50"
          >
            &times;
          </button>
        </div>

        <div className="p-5">
          <div className="flex flex-col items-center">
            <div className="size-36 overflow-hidden rounded-full border border-gray-200 bg-gray-100">
              {avatarPreview || info?.avatar ? (
                <img
                  src={avatarPreview || info.avatar}
                  alt="Avatar preview"
                  className="size-full object-cover"
                />
              ) : (
                <div className="flex size-full items-center justify-center text-3xl font-semibold text-gray-500">
                  {initials}
                </div>
              )}
            </div>

            <p className="mt-3 text-sm font-medium text-gray-700">
              {displayName}
            </p>

            <p className="mt-1 text-xs text-gray-400">
              Chọn ảnh mới để thay đổi ảnh đại diện
            </p>
          </div>

          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            onChange={handleAvatarChange}
            className="hidden"
          />

          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="mt-5 w-full rounded border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
          >
            Chọn ảnh từ thiết bị
          </button>

          {uploading && (
            <div className="mt-4 w-full">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-200">
                <div className="h-full w-1/3 animate-loading-bar rounded-full bg-rent-primary" />
              </div>

              <p className="mt-2 text-center text-xs text-gray-500">
                Đang tải ảnh lên...
              </p>
            </div>
          )}

          {error && (
            <p className="mt-2 text-center text-xs text-red-500">{error}</p>
          )}
        </div>

        <div className="flex justify-end gap-2 border-t border-gray-100 px-5 py-4">
          <button
            type="button"
            onClick={onClose}
            disabled={uploading}
            className="rounded px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 disabled:opacity-50"
          >
            Hủy
          </button>

          <button
            type="button"
            onClick={handleUpdate}
            disabled={uploading}
            className="rounded bg-rent-primary px-5 py-2 text-sm font-medium text-white transition hover:bg-rent-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
          >
            {uploading ? "Đang tải lên..." : "Cập nhật ảnh"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AvatarModal;
