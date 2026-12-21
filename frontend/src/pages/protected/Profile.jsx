import { useEffect, useRef, useState } from "react";
import { useInfo } from "../../hooks/useInfo";
import { useToast } from "../../hooks/useToast";
import { updateProfileApi } from "../../apis/userApi";
import ProfileEditModal from "../../components/common/ProfileEditModal";

const Profile = () => {
  const { info, setInfo } = useInfo();
  const { handleShowToast } = useToast();
  const fileInputRef = useRef(null);

  const [avatarPreview, setAvatarPreview] = useState(info?.avatar || "");
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  useEffect(() => {
    setAvatarPreview(info?.avatar || "");
  }, [info]);

  const initial = info?.userName?.trim()?.charAt(0)?.toUpperCase() || "U";
  const roleName = info?.role === "landlord" ? "Chủ trọ" : "Người dùng";

  const handleAvatarChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const previewUrl = URL.createObjectURL(file);
    setAvatarPreview(previewUrl);
    setUploadingAvatar(true);

    try {
      const formData = new FormData();
      formData.append("avatar", file);

      const res = await updateProfileApi(formData);

      if (res.success) {
        setInfo(res.data);
        setAvatarPreview(res.data?.avatar || "");
        handleShowToast(res.message || "Cập nhật ảnh đại diện thành công!", "success");
      } else {
        setAvatarPreview(info?.avatar || "");
        handleShowToast(res.message || "Cập nhật ảnh đại diện thất bại!", "error");
      }
    } catch (error) {
      setAvatarPreview(info?.avatar || "");
      handleShowToast(error?.response?.data?.message || error?.message || "Cập nhật ảnh đại diện thất bại!", "error");
    } finally {
      URL.revokeObjectURL(previewUrl);
      setUploadingAvatar(false);
      event.target.value = "";
    }
  };

  return (
    <main className="min-w-0 flex-1">
      <div className="mx-auto max-w-4xl">
        <section className="overflow-hidden rounded-lg border border-gray-200 bg-white">
          <div className="relative h-32 overflow-hidden bg-[#c5d7d9] sm:h-36">
            <div className="absolute -left-20 -top-36 size-[300px] rounded-full bg-[#a3babe]" />
            <div className="absolute -right-16 -top-32 size-[260px] rounded-full border-[45px] border-white/25" />
            <div className="absolute right-1/4 top-0 h-full w-14 bg-white/15" />
          </div>

          <div className="relative px-5 pb-6 sm:px-7">
            <div className="relative -mt-14 mb-4 flex size-28 items-center justify-center">
              {avatarPreview ? (
                <img src={avatarPreview} alt={info?.userName || "Avatar"} className="size-full rounded-full border-4 border-white bg-white object-cover" />
              ) : (
                <div className="flex size-full items-center justify-center rounded-full border-4 border-white bg-rent-primary text-3xl font-semibold text-white">
                  {initial}
                </div>
              )}

              <input ref={fileInputRef} type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />

              <button type="button" disabled={uploadingAvatar} onClick={() => fileInputRef.current?.click()} title="Thay đổi ảnh đại diện" className="absolute bottom-1 right-0 flex size-7 cursor-pointer items-center justify-center rounded-full border border-gray-200 bg-white text-gray-700 disabled:opacity-50">
                {uploadingAvatar ? (
                  <svg className="size-3.5 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="3" className="opacity-25" />
                    <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                  </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" className="size-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 7.5h1.386c.376 0 .735-.15.996-.414l.736-.744a1.5 1.5 0 0 1 1.068-.442h2.128c.4 0 .784.16 1.068.442l.736.744c.261.264.62.414.996.414h1.386A1.5 1.5 0 0 1 18.75 9v8.25a1.5 1.5 0 0 1-1.5 1.5H6.75a1.5 1.5 0 0 1-1.5-1.5V9a1.5 1.5 0 0 1 1.5-1.5Z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 12.75a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0Z" />
                  </svg>
                )}
              </button>
            </div>

            <button type="button" onClick={() => setIsEditModalOpen(true)} title="Chỉnh sửa hồ sơ" className="absolute right-5 top-5 flex size-8 cursor-pointer items-center justify-center rounded-full text-gray-600 hover:bg-gray-100 sm:right-7">
              <svg xmlns="http://www.w3.org/2000/svg" className="size-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.77a4.5 4.5 0 0 1-1.897 1.13l-3.6 1.08 1.08-3.6a4.5 4.5 0 0 1 1.13-1.897l9.567-9.567Z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M18 13.5V19.5A1.5 1.5 0 0 1 16.5 21h-12A1.5 1.5 0 0 1 3 19.5v-12A1.5 1.5 0 0 1 4.5 6H11" />
              </svg>
            </button>

            <div className="max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-semibold text-gray-900 sm:text-2xl">
                  {info?.userName || "Người dùng Rentify"}
                </h1>

                <span className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-medium text-rent-primary">
                  <svg xmlns="http://www.w3.org/2000/svg" className="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                  </svg>
                  {roleName}
                </span>
              </div>

              <p className="mt-1.5 text-sm text-gray-500">{info?.email}</p>
              {info?.phone && (
                <p className="mt-1 text-sm text-gray-500">
                  Số điện thoại: <span className="font-medium text-gray-700">{info.phone}</span>
                </p>
              )}

              <div className="mt-5">
                <button type="button" onClick={() => setIsEditModalOpen(true)} className="cursor-pointer rounded-full bg-rent-primary px-5 py-2 text-sm font-medium text-white">
                  Chỉnh sửa hồ sơ
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>

      <ProfileEditModal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} />
    </main>
  );
};

export default Profile;