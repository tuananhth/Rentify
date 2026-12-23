import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { createRoomApi } from "../../apis/roomApi";
import { getCategoriesApi } from "../../apis/categoryApi";
import { useToast } from "../../hooks/useToast";
import { createRoomValidation } from "../../validations/roomValidation";

const COMMON_UTILITIES = [
  "Wifi",
  "Điều hòa",
  "Nóng lạnh",
  "Máy giặt",
  "Tủ lạnh",
  "Ban công",
  "Chỗ để xe",
  "Giờ giấc tự do",
  "Không chung chủ",
];

const MAX_IMAGES = 8;

const CreateRoomModalContent = ({ onClose, onSuccess }) => {
  const { handleShowToast } = useToast();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [categories, setCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(true);

  const [title, setTitle] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [price, setPrice] = useState("");
  const [area, setArea] = useState("");
  const [address, setAddress] = useState("");
  const [description, setDescription] = useState("");
  const [utilities, setUtilities] = useState([]);
  const [customUtility, setCustomUtility] = useState("");
  const [selectedImages, setSelectedImages] = useState([]); // [{ file, previewUrl }]

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const selectedImagesRef = useRef(selectedImages);
  selectedImagesRef.current = selectedImages;

  useEffect(() => {
    let active = true;

    const fetchCategories = async () => {
      try {
        const res = await getCategoriesApi();
        if (active && res?.success && Array.isArray(res.data)) {
          setCategories(res.data);
          if (res.data.length > 0) {
            setCategoryId(res.data[0]._id);
          }
        }
      } catch (error) {
        if (active) {
          handleShowToast(
            error?.response?.data?.message || "Không thể tải danh mục phòng.",
            "error"
          );
        }
      } finally {
        if (active) setLoadingCategories(false);
      }
    };

    fetchCategories();

    return () => {
      active = false;
      selectedImagesRef.current.forEach((item) => {
        URL.revokeObjectURL(item.previewUrl);
      });
    };
  }, [handleShowToast]);

  const toggleUtility = (item) => {
    setUtilities((prev) =>
      prev.includes(item) ? prev.filter((u) => u !== item) : [...prev, item]
    );
  };

  const handleAddCustomUtility = () => {
    const value = customUtility.trim();
    if (!value) return;
    if (!utilities.includes(value)) {
      setUtilities((prev) => [...prev, value]);
    }
    setCustomUtility("");
  };

  const handleImageChange = (event) => {
    const files = Array.from(event.target.files || []);
    if (files.length === 0) return;

    const remaining = MAX_IMAGES - selectedImages.length;
    if (remaining <= 0) {
      handleShowToast(`Tối đa ${MAX_IMAGES} ảnh cho mỗi tin đăng.`, "error");
      event.target.value = "";
      return;
    }

    const accepted = files.slice(0, remaining).map((file) => ({
      file,
      previewUrl: URL.createObjectURL(file),
    }));

    if (files.length > remaining) {
      handleShowToast(`Chỉ có thể thêm tối đa ${MAX_IMAGES} ảnh.`, "error");
    }

    setSelectedImages((prev) => [...prev, ...accepted]);
    event.target.value = "";
  };

  const handleRemoveImage = (index) => {
    setSelectedImages((prev) => {
      const target = prev[index];
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((_, i) => i !== index);
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      await createRoomValidation.validate(
        {
          title,
          categoryId,
          price: price === "" ? undefined : Number(price),
          area: area === "" ? undefined : Number(area),
          address,
          description,
        },
        { abortEarly: false }
      );
      setErrors({});
    } catch (validationError) {
      const nextErrors = {};
      validationError.inner?.forEach((err) => {
        if (err.path && !nextErrors[err.path]) {
          nextErrors[err.path] = err.message;
        }
      });
      setErrors(nextErrors);
      return;
    }

    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("title", title.trim());
      formData.append("categoryId", categoryId);
      formData.append("price", String(Number(price)));
      formData.append("area", String(Number(area)));
      formData.append("address", address.trim());
      formData.append("description", description.trim());
      formData.append("utilities", JSON.stringify(utilities));
      selectedImages.forEach(({ file }) => {
        formData.append("images", file);
      });

      const res = await createRoomApi(formData);

      if (res?.success) {
        handleShowToast(res.message || "Đăng tin phòng trọ thành công!", "success");
        onClose();
        if (onSuccess) {
          onSuccess(res.data);
        } else {
          navigate("/rooms");
        }
      } else {
        handleShowToast(res?.message || "Đăng tin thất bại!", "error");
      }
    } catch (error) {
      handleShowToast(
        error?.response?.data?.message || error?.message || "Đăng tin thất bại!",
        "error"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const customUtilities = utilities.filter((u) => !COMMON_UTILITIES.includes(u));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={() => !submitting && onClose()}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-lg bg-white shadow-lg"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4 sm:px-6">
          <h2 className="text-lg font-semibold text-gray-900">Đăng tin cho thuê</h2>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="flex size-8 cursor-pointer items-center justify-center rounded-full text-gray-500 hover:bg-gray-100 disabled:opacity-50"
            aria-label="Đóng"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="size-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4 sm:px-6">
            <div>
              <label htmlFor="room-title" className="mb-1 block text-sm font-medium text-gray-700">
                Tiêu đề <span className="text-red-500">*</span>
              </label>
              <input
                id="room-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="VD: Phòng trọ mới xây gần ĐH Bách Khoa"
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-rent-primary"
              />
              {errors.title && <p className="mt-1 text-xs text-red-500">{errors.title}</p>}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="room-category" className="mb-1 block text-sm font-medium text-gray-700">
                  Danh mục <span className="text-red-500">*</span>
                </label>
                <select
                  id="room-category"
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  disabled={loadingCategories}
                  className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-rent-primary disabled:bg-gray-50"
                >
                  {loadingCategories ? (
                    <option value="">Đang tải...</option>
                  ) : categories.length === 0 ? (
                    <option value="">Không có danh mục</option>
                  ) : (
                    categories.map((cat) => (
                      <option key={cat._id} value={cat._id}>
                        {cat.name}
                      </option>
                    ))
                  )}
                </select>
                {errors.categoryId && (
                  <p className="mt-1 text-xs text-red-500">{errors.categoryId}</p>
                )}
              </div>

              <div>
                <label htmlFor="room-price" className="mb-1 block text-sm font-medium text-gray-700">
                  Giá thuê (VNĐ/tháng) <span className="text-red-500">*</span>
                </label>
                <input
                  id="room-price"
                  type="number"
                  min="0"
                  step="10000"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="VD: 3000000"
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-rent-primary"
                />
                {errors.price && <p className="mt-1 text-xs text-red-500">{errors.price}</p>}
              </div>

              <div>
                <label htmlFor="room-area" className="mb-1 block text-sm font-medium text-gray-700">
                  Diện tích (m²) <span className="text-red-500">*</span>
                </label>
                <input
                  id="room-area"
                  type="number"
                  min="1"
                  step="0.5"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  placeholder="VD: 25"
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-rent-primary"
                />
                {errors.area && <p className="mt-1 text-xs text-red-500">{errors.area}</p>}
              </div>
            </div>

            <div>
              <label htmlFor="room-address" className="mb-1 block text-sm font-medium text-gray-700">
                Địa chỉ <span className="text-red-500">*</span>
              </label>
              <input
                id="room-address"
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="VD: 54 Nguyễn Lương Bằng, Liên Chiểu, Đà Nẵng"
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-rent-primary"
              />
              {errors.address && <p className="mt-1 text-xs text-red-500">{errors.address}</p>}
            </div>

            <div>
              <label htmlFor="room-description" className="mb-1 block text-sm font-medium text-gray-700">
                Mô tả chi tiết <span className="text-red-500">*</span>
              </label>
              <textarea
                id="room-description"
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Mô tả về phòng, giờ giấc, chi phí điện nước, nội thất..."
                className="w-full resize-none rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-rent-primary"
              />
              <div className="mt-1 flex items-center justify-between">
                {errors.description ? (
                  <p className="text-xs text-red-500">{errors.description}</p>
                ) : (
                  <span />
                )}
                <span className="text-xs text-gray-400">{description.length}/2000</span>
              </div>
            </div>

            <div>
              <span className="mb-2 block text-sm font-medium text-gray-700">Tiện ích</span>
              <div className="flex flex-wrap gap-2">
                {COMMON_UTILITIES.map((item) => {
                  const selected = utilities.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => toggleUtility(item)}
                      className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition ${
                        selected
                          ? "border-rent-primary bg-blue-50 text-rent-primary"
                          : "border-gray-200 bg-white text-gray-600 hover:border-gray-300"
                      }`}
                    >
                      {item}
                    </button>
                  );
                })}
                {customUtilities.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleUtility(item)}
                    className="cursor-pointer rounded-full border border-rent-primary bg-blue-50 px-3 py-1 text-xs font-medium text-rent-primary"
                  >
                    {item} ×
                  </button>
                ))}
              </div>
              <div className="mt-2 flex gap-2">
                <input
                  type="text"
                  value={customUtility}
                  onChange={(e) => setCustomUtility(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddCustomUtility();
                    }
                  }}
                  placeholder="Thêm tiện ích khác..."
                  className="flex-1 rounded-md border border-gray-300 px-3 py-1.5 text-sm outline-none focus:border-rent-primary"
                />
                <button
                  type="button"
                  onClick={handleAddCustomUtility}
                  className="cursor-pointer rounded-md border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Thêm
                </button>
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">
                  Hình ảnh ({selectedImages.length}/{MAX_IMAGES})
                </span>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={selectedImages.length >= MAX_IMAGES}
                  className="cursor-pointer text-xs font-medium text-rent-primary hover:underline disabled:cursor-not-allowed disabled:opacity-50"
                >
                  + Chọn ảnh
                </button>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageChange}
                className="hidden"
              />

              {selectedImages.length === 0 ? (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex w-full cursor-pointer flex-col items-center justify-center rounded-md border border-dashed border-gray-300 py-6 text-gray-500 hover:border-rent-primary hover:text-rent-primary"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="mb-1.5 size-7"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Zm10.5-11.25h.008v.008h-.008V8.25Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z"
                    />
                  </svg>
                  <span className="text-sm">Bấm để tải ảnh phòng (tối đa {MAX_IMAGES} ảnh)</span>
                </button>
              ) : (
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                  {selectedImages.map((item, index) => (
                    <div
                      key={item.previewUrl}
                      className="group relative aspect-square overflow-hidden rounded-md border border-gray-200"
                    >
                      <img
                        src={item.previewUrl}
                        alt={`Ảnh ${index + 1}`}
                        className="size-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveImage(index)}
                        className="absolute right-1 top-1 flex size-6 cursor-pointer items-center justify-center rounded-full bg-black/60 text-xs text-white hover:bg-black/80"
                        aria-label="Xóa ảnh"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-2 border-t border-gray-200 px-5 py-3 sm:px-6">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="cursor-pointer rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="cursor-pointer rounded-md bg-rent-primary px-4 py-2 text-sm font-medium text-white hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Đang đăng tin..." : "Đăng tin"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const CreateRoomModal = ({ isOpen, onClose, onSuccess }) => {
  if (!isOpen) return null;
  return <CreateRoomModalContent onClose={onClose} onSuccess={onSuccess} />;
};

export default CreateRoomModal;
