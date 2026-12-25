import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  CalendarCheck,
  ChevronRight,
  Flag,
  Heart,
  MapPin,
  Maximize2,
  Phone,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { getRoomDetailApi } from "../../../apis/roomApi";
import {
  createReviewApi,
  deleteReviewApi,
  getRoomReviewsApi,
} from "../../../apis/reviewApi";
import {
  addFavoriteApi,
  checkFavoriteApi,
  removeFavoriteApi,
} from "../../../apis/favoriteApi";
import { createBookingApi } from "../../../apis/bookingApi";
import { createReportApi } from "../../../apis/reportApi";
import { useInfo } from "../../../hooks/useInfo";
import { useToast } from "../../../hooks/useToast";
import { formatDate } from "../../../utils/formatDate";
import {
  formatRoomPrice,
  ROOM_STATUS_MAP,
} from "../../../utils/room";

const REPORT_REASONS = [
  "Thông tin sai sự thật",
  "Giá thuê không đúng thực tế",
  "Hình ảnh không khớp với phòng",
  "Tin đăng trùng lặp / spam",
  "Nghi ngờ lừa đảo",
  "Khác",
];

const RoomDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { info } = useInfo();
  const { handleShowToast } = useToast();

  const isLoggedIn = Boolean(info?._id);

  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  const [isFavorite, setIsFavorite] = useState(false);
  const [togglingFav, setTogglingFav] = useState(false);

  // Reviews state
  const [reviews, setReviews] = useState([]);
  const [ratingInput, setRatingInput] = useState(5);
  const [commentInput, setCommentInput] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  // Booking modal state
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [bookingDate, setBookingDate] = useState("");
  const [bookingTime, setBookingTime] = useState("09:00");
  const [bookingNote, setBookingNote] = useState("");
  const [submittingBooking, setSubmittingBooking] = useState(false);

  // Report modal state
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState(REPORT_REASONS[0]);
  const [reportDescription, setReportDescription] = useState("");
  const [submittingReport, setSubmittingReport] = useState(false);

  useEffect(() => {
    let active = true;

    Promise.allSettled([getRoomDetailApi(id), getRoomReviewsApi(id)])
      .then(([roomResult, reviewsResult]) => {
        if (!active) return;

        if (roomResult.status === "fulfilled" && roomResult.value?.success) {
          setRoom(roomResult.value.data);
          setActiveImageIdx(0);
          setError("");
        } else {
          const errMsg =
            roomResult.status === "rejected"
              ? roomResult.reason?.message
              : roomResult.value?.message;
          setError(errMsg || "Không tìm thấy thông tin phòng trọ");
          setRoom(null);
        }

        if (reviewsResult.status === "fulfilled" && reviewsResult.value?.success) {
          setReviews(
            Array.isArray(reviewsResult.value.data) ? reviewsResult.value.data : []
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    if (!isLoggedIn || !id) return;
    let active = true;

    checkFavoriteApi(id)
      .then((res) => {
        if (!active) return;
        setIsFavorite(Boolean(res?.data?.isFavorite ?? res?.isFavorite ?? res?.data));
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [id, isLoggedIn]);

  const avgRating = useMemo(() => {
    if (reviews.length === 0) return 0;
    const sum = reviews.reduce((acc, r) => acc + Number(r.rating || 0), 0);
    return (sum / reviews.length).toFixed(1);
  }, [reviews]);

  const requireLogin = () => {
    handleShowToast("Vui lòng đăng nhập để thực hiện thao tác này", "warning");
    navigate("/login");
  };

  const handleToggleFavorite = async () => {
    if (!isLoggedIn) return requireLogin();
    setTogglingFav(true);
    try {
      if (isFavorite) {
        const res = await removeFavoriteApi(id);
        if (res?.success) {
          setIsFavorite(false);
          handleShowToast("Đã xóa khỏi danh sách yêu thích", "success");
        }
      } else {
        const res = await addFavoriteApi(id);
        if (res?.success) {
          setIsFavorite(true);
          handleShowToast("Đã lưu vào danh sách yêu thích", "success");
        }
      }
    } catch (err) {
      handleShowToast(err?.message || "Không thể cập nhật yêu thích", "error");
    } finally {
      setTogglingFav(false);
    }
  };

  const handleSubmitBooking = async (e) => {
    e.preventDefault();
    if (!isLoggedIn) return requireLogin();
    if (!bookingDate || !bookingTime) {
      handleShowToast("Vui lòng chọn ngày và giờ xem phòng", "warning");
      return;
    }

    setSubmittingBooking(true);
    try {
      const res = await createBookingApi(id, bookingDate, bookingTime, bookingNote);
      if (res?.success) {
        handleShowToast("Đặt lịch xem phòng thành công!", "success");
        setShowBookingModal(false);
        setBookingDate("");
        setBookingNote("");
      } else {
        handleShowToast(res?.message || "Đặt lịch thất bại", "error");
      }
    } catch (err) {
      handleShowToast(err?.message || "Đặt lịch thất bại", "error");
    } finally {
      setSubmittingBooking(false);
    }
  };

  const handleSubmitReport = async (e) => {
    e.preventDefault();
    if (!isLoggedIn) return requireLogin();

    setSubmittingReport(true);
    try {
      const res = await createReportApi(id, reportReason, reportDescription);
      if (res?.success) {
        handleShowToast("Đã gửi báo cáo tin đăng", "success");
        setShowReportModal(false);
        setReportDescription("");
      } else {
        handleShowToast(res?.message || "Gửi báo cáo thất bại", "error");
      }
    } catch (err) {
      handleShowToast(err?.message || "Gửi báo cáo thất bại", "error");
    } finally {
      setSubmittingReport(false);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!isLoggedIn) return requireLogin();
    if (!commentInput.trim()) {
      handleShowToast("Vui lòng nhập nội dung đánh giá", "warning");
      return;
    }

    setSubmittingReview(true);
    try {
      const res = await createReviewApi(id, ratingInput, commentInput.trim());
      if (res?.success) {
        handleShowToast("Cảm ơn bạn đã đánh giá!", "success");
        setCommentInput("");
        setRatingInput(5);
        const refreshed = await getRoomReviewsApi(id);
        if (refreshed?.success && Array.isArray(refreshed.data)) {
          setReviews(refreshed.data);
        }
      } else {
        handleShowToast(res?.message || "Không thể gửi đánh giá", "error");
      }
    } catch (err) {
      handleShowToast(err?.message || "Không thể gửi đánh giá", "error");
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    try {
      const res = await deleteReviewApi(reviewId);
      if (res?.success) {
        setReviews((prev) => prev.filter((r) => r._id !== reviewId));
        handleShowToast("Đã xóa đánh giá", "success");
      }
    } catch (err) {
      handleShowToast(err?.message || "Không thể xóa đánh giá", "error");
    }
  };

  if (loading) {
    return (
      <main className="min-h-[60vh] bg-zinc-50/50 py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="animate-pulse space-y-6">
            <div className="h-5 w-52 rounded-full bg-zinc-200" />
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="h-[420px] rounded-3xl bg-zinc-200 lg:col-span-8" />
              <div className="h-[320px] rounded-3xl bg-zinc-200 lg:col-span-4" />
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (error || !room) {
    return (
      <main className="mx-auto flex min-h-[60vh] max-w-7xl flex-col items-center justify-center gap-4 px-4 py-20 text-center sm:px-6 lg:px-8">
        <h1 className="text-2xl font-extrabold text-zinc-950">
          Không tìm thấy phòng trọ
        </h1>
        <p className="max-w-md text-sm text-zinc-500">
          {error || "Tin đăng có thể đã bị xóa hoặc không tồn tại."}
        </p>
        <Link
          to="/rooms"
          className="mt-2 rounded-full bg-rent-primary px-6 py-3 text-sm font-semibold text-white transition hover:bg-rent-primary-hover"
        >
          Quay lại danh sách phòng
        </Link>
      </main>
    );
  }

  const images = Array.isArray(room.images) ? room.images : [];
  const activeImage = images[activeImageIdx] || "";
  const statusInfo = ROOM_STATUS_MAP[room.status] || ROOM_STATUS_MAP.available;
  const owner = room.ownerId || {};
  const ownerInitial = owner.userName?.trim()?.charAt(0)?.toUpperCase() || "H";
  const isOwner = owner._id && info?._id && owner._id === info._id;

  return (
    <main className="min-h-screen bg-zinc-50/50 py-6 sm:py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="mb-5 flex flex-wrap items-center gap-1.5 text-xs font-medium text-zinc-500">
          <Link to="/" className="transition hover:text-rent-primary">
            Trang chủ
          </Link>
          <ChevronRight className="size-3.5 text-zinc-400" />
          <Link to="/rooms" className="transition hover:text-rent-primary">
            Tìm phòng
          </Link>
          <ChevronRight className="size-3.5 text-zinc-400" />
          <span className="line-clamp-1 font-semibold text-zinc-900">
            {room.title}
          </span>
        </nav>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Left Main Column */}
          <div className="space-y-6 lg:col-span-8">
            {/* Gallery Card */}
            <div className="overflow-hidden rounded-3xl border border-zinc-200/80 bg-white p-3 shadow-[0_8px_28px_rgba(0,0,0,0.03)] sm:p-4">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-zinc-100">
                {activeImage ? (
                  <img
                    src={activeImage}
                    alt={room.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-sm text-zinc-400">
                    Chưa có hình ảnh cho phòng này
                  </div>
                )}
                <span
                  className={`absolute left-3.5 top-3.5 rounded-full border px-3 py-1 text-xs font-semibold shadow-2xs backdrop-blur-xs ${statusInfo.className}`}
                >
                  {statusInfo.label}
                </span>
              </div>

              {images.length > 1 && (
                <div className="mt-3 flex gap-2.5 overflow-x-auto pb-1">
                  {images.map((img, idx) => (
                    <button
                      key={img + idx}
                      type="button"
                      onClick={() => setActiveImageIdx(idx)}
                      className={`h-16 w-24 shrink-0 overflow-hidden rounded-xl border-2 transition cursor-pointer ${
                        idx === activeImageIdx
                          ? "border-rent-primary ring-2 ring-rent-primary/20"
                          : "border-transparent opacity-65 hover:opacity-100"
                      }`}
                    >
                      <img
                        src={img}
                        alt={`${room.title} ${idx + 1}`}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Room Info Card */}
            <div className="rounded-3xl border border-zinc-200/80 bg-white p-6 shadow-[0_8px_28px_rgba(0,0,0,0.03)] sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                {room.categoryId?.name && (
                  <span className="rounded-full bg-rent-primary-light px-3 py-1 text-xs font-semibold text-rent-primary">
                    {room.categoryId.name}
                  </span>
                )}
                <span className="text-xs font-medium text-zinc-400">
                  Đăng ngày {formatDate(room.createdAt)}
                </span>
              </div>

              <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-zinc-950 sm:text-3xl">
                {room.title}
              </h1>

              <p className="mt-2.5 flex items-start gap-2 text-sm text-zinc-600">
                <MapPin className="mt-0.5 size-4 shrink-0 text-rent-primary" />
                <span>{room.address}</span>
              </p>

              <div className="mt-6 border-t border-zinc-100 pt-6">
                <h2 className="text-base font-bold text-zinc-950">Mô tả chi tiết</h2>
                <p className="mt-3 whitespace-pre-line text-sm leading-7 text-zinc-600">
                  {room.description}
                </p>
              </div>

              {Array.isArray(room.utilities) && room.utilities.length > 0 && (
                <div className="mt-6 border-t border-zinc-100 pt-6">
                  <h2 className="text-base font-bold text-zinc-950">Tiện ích đi kèm</h2>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {room.utilities.map((item) => (
                      <span
                        key={item}
                        className="inline-flex items-center gap-2 rounded-full border border-zinc-200/80 bg-zinc-50 px-3.5 py-1.5 text-xs font-semibold text-zinc-800"
                      >
                        <span className="size-1.5 rounded-full bg-rent-primary" />
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Reviews Card */}
            <div className="rounded-3xl border border-zinc-200/80 bg-white p-6 shadow-[0_8px_28px_rgba(0,0,0,0.03)] sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-bold text-zinc-950">
                  Đánh giá ({reviews.length})
                </h2>
                {reviews.length > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700">
                    <Star className="size-3.5 fill-amber-400 text-amber-400" />
                    {avgRating} / 5.0
                  </span>
                )}
              </div>

              <form onSubmit={handleSubmitReview} className="mt-5 space-y-3 border-b border-zinc-100 pb-6">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-zinc-600">Chấm điểm:</span>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRatingInput(star)}
                        className={`transition cursor-pointer ${
                          star <= ratingInput ? "text-amber-400" : "text-zinc-200 hover:text-amber-200"
                        }`}
                      >
                        <Star className="size-5 fill-current" />
                      </button>
                    ))}
                  </div>
                </div>
                <textarea
                  rows={3}
                  value={commentInput}
                  onChange={(e) => setCommentInput(e.target.value)}
                  placeholder={
                    isLoggedIn
                      ? "Chia sẻ trải nghiệm thực tế của bạn về phòng trọ này..."
                      : "Đăng nhập để viết đánh giá cho phòng trọ này"
                  }
                  className="w-full rounded-2xl border border-zinc-200 bg-zinc-50/70 p-3.5 text-sm text-zinc-900 placeholder:text-zinc-400 outline-none transition focus:border-rent-primary focus:bg-white focus:ring-2 focus:ring-rent-primary/15"
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="rounded-full bg-zinc-950 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-zinc-800 disabled:opacity-60 cursor-pointer"
                  >
                    {submittingReview ? "Đang gửi..." : "Gửi đánh giá"}
                  </button>
                </div>
              </form>

              <div className="mt-5 space-y-4">
                {reviews.length === 0 ? (
                  <p className="py-6 text-center text-sm text-zinc-400">
                    Chưa có đánh giá nào cho phòng trọ này.
                  </p>
                ) : (
                  reviews.map((rev) => {
                    const reviewer = rev.userId || {};
                    const isOwnReview =
                      reviewer._id && info?._id && reviewer._id === info._id;

                    return (
                      <div
                        key={rev._id}
                        className="rounded-2xl border border-zinc-100 bg-zinc-50/50 p-4"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <div className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-rent-primary-light text-xs font-bold text-rent-primary">
                              {reviewer.avatar ? (
                                <img
                                  src={reviewer.avatar}
                                  alt={reviewer.userName}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                reviewer.userName?.charAt(0)?.toUpperCase() || "U"
                              )}
                            </div>
                            <div>
                              <p className="text-sm font-bold text-zinc-950">
                                {reviewer.userName || "Người dùng"}
                              </p>
                              <div className="flex items-center gap-0.5 text-amber-400">
                                {Array.from({ length: Number(rev.rating || 5) }).map((_, i) => (
                                  <Star key={i} className="size-3 fill-current" />
                                ))}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-[11px] font-medium text-zinc-400">
                              {formatDate(rev.createdAt)}
                            </span>
                            {isOwnReview && (
                              <button
                                type="button"
                                onClick={() => handleDeleteReview(rev._id)}
                                className="inline-flex items-center gap-1 text-xs font-medium text-red-600 transition hover:underline cursor-pointer"
                              >
                                <Trash2 className="size-3.5" />
                                Xóa
                              </button>
                            )}
                          </div>
                        </div>
                        <p className="mt-2.5 text-sm leading-6 text-zinc-600">
                          {rev.comment}
                        </p>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          {/* Right Sticky Sidebar: Price + Host + Actions */}
          <aside className="space-y-5 lg:sticky lg:top-[126px] lg:col-span-4">
            <div className="rounded-3xl border border-zinc-200/80 bg-white p-6 shadow-[0_12px_38px_rgba(0,0,0,0.05)]">
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Giá thuê hàng tháng
              </p>
              <p className="mt-1.5 text-3xl font-extrabold tracking-tight text-rent-primary">
                {formatRoomPrice(room.price)}
              </p>

              <div className="mt-5 grid grid-cols-2 gap-3 rounded-2xl border border-zinc-100 bg-zinc-50/70 p-3.5">
                <div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-zinc-500">
                    <Maximize2 className="size-3.5" />
                    Diện tích
                  </span>
                  <p className="mt-0.5 text-base font-bold text-zinc-950">{room.area} m²</p>
                </div>
                <div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-zinc-500">
                    <Star className="size-3.5 text-amber-400 fill-amber-400" />
                    Đánh giá
                  </span>
                  <p className="mt-0.5 text-base font-bold text-zinc-950">
                    {reviews.length > 0 ? `${avgRating} (${reviews.length})` : "Mới"}
                  </p>
                </div>
              </div>

              {/* Host Info */}
              <div className="mt-5 flex items-center gap-3 rounded-2xl border border-zinc-100 bg-white p-3.5">
                {owner.avatar ? (
                  <img
                    src={owner.avatar}
                    alt={owner.userName}
                    className="size-12 shrink-0 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-rent-primary text-sm font-bold text-white">
                    {ownerInitial}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-zinc-400">Chủ phòng (Host)</p>
                  <p className="truncate text-sm font-bold text-zinc-950">
                    {owner.userName || "Chủ nhà"}
                  </p>
                  {owner.phone && (
                    <p className="mt-0.5 inline-flex items-center gap-1 text-xs font-semibold text-rent-primary">
                      <Phone className="size-3" />
                      {owner.phone}
                    </p>
                  )}
                </div>
              </div>

              {/* CTA Buttons */}
              <div className="mt-5 flex flex-col gap-2.5">
                {!isOwner && (
                  <button
                    type="button"
                    disabled={room.status !== "available"}
                    onClick={() =>
                      isLoggedIn ? setShowBookingModal(true) : requireLogin()
                    }
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-rent-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-rent-primary-hover disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                  >
                    <CalendarCheck className="size-4" />
                    {room.status === "available"
                      ? "Đặt lịch xem phòng"
                      : "Phòng hiện không trống"}
                  </button>
                )}

                <button
                  type="button"
                  disabled={togglingFav}
                  onClick={handleToggleFavorite}
                  className={`inline-flex w-full items-center justify-center gap-2 rounded-full border px-5 py-3 text-sm font-semibold transition cursor-pointer ${
                    isFavorite
                      ? "border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100"
                      : "border-zinc-200 bg-white text-zinc-900 hover:border-rent-primary hover:text-rent-primary"
                  }`}
                >
                  <Heart className={`size-4 ${isFavorite ? "fill-rose-500 text-rose-500" : ""}`} />
                  {isFavorite ? "Đã lưu yêu thích" : "Lưu phòng yêu thích"}
                </button>

                {!isOwner && (
                  <button
                    type="button"
                    onClick={() =>
                      isLoggedIn ? setShowReportModal(true) : requireLogin()
                    }
                    className="mt-1 inline-flex w-full items-center justify-center gap-1.5 rounded-full py-2 text-xs font-medium text-zinc-500 transition hover:bg-red-50 hover:text-red-600 cursor-pointer"
                  >
                    <Flag className="size-3.5" />
                    Báo cáo tin đăng
                  </button>
                )}
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Booking Modal */}
      {showBookingModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl border border-zinc-100 bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-extrabold text-zinc-950">
                  Đặt lịch xem phòng
                </h3>
                <p className="mt-1 line-clamp-1 text-xs text-zinc-500">
                  {room.title}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowBookingModal(false)}
                className="rounded-full p-1.5 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700 cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>
            <form onSubmit={handleSubmitBooking} className="mt-5 space-y-3.5">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-zinc-700">
                  Ngày xem phòng
                </label>
                <input
                  type="date"
                  required
                  min={new Date().toISOString().split("T")[0]}
                  value={bookingDate}
                  onChange={(e) => setBookingDate(e.target.value)}
                  className="h-11 w-full rounded-xl border border-zinc-200 px-3.5 text-sm outline-none transition focus:border-rent-primary focus:ring-2 focus:ring-rent-primary/15"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-zinc-700">
                  Giờ dự kiến
                </label>
                <input
                  type="time"
                  required
                  value={bookingTime}
                  onChange={(e) => setBookingTime(e.target.value)}
                  className="h-11 w-full rounded-xl border border-zinc-200 px-3.5 text-sm outline-none transition focus:border-rent-primary focus:ring-2 focus:ring-rent-primary/15"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-zinc-700">
                  Ghi chú cho chủ phòng
                </label>
                <textarea
                  rows={3}
                  value={bookingNote}
                  onChange={(e) => setBookingNote(e.target.value)}
                  placeholder="Ví dụ: Mình muốn xem phòng vào buổi sáng..."
                  className="w-full rounded-xl border border-zinc-200 p-3.5 text-sm outline-none transition focus:border-rent-primary focus:ring-2 focus:ring-rent-primary/15"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowBookingModal(false)}
                  className="rounded-full border border-zinc-200 px-5 py-2.5 text-xs font-semibold text-zinc-700 transition hover:bg-zinc-50 cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={submittingBooking}
                  className="rounded-full bg-rent-primary px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-rent-primary-hover disabled:opacity-60 cursor-pointer"
                >
                  {submittingBooking ? "Đang gửi..." : "Xác nhận đặt lịch"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Report Modal */}
      {showReportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl border border-zinc-100 bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-lg font-extrabold text-zinc-950">
                Báo cáo tin đăng
              </h3>
              <button
                type="button"
                onClick={() => setShowReportModal(false)}
                className="rounded-full p-1.5 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700 cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>
            <form onSubmit={handleSubmitReport} className="mt-5 space-y-3.5">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-zinc-700">
                  Lý do báo cáo
                </label>
                <select
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  className="h-11 w-full rounded-xl border border-zinc-200 px-3.5 text-sm outline-none transition focus:border-rent-primary focus:ring-2 focus:ring-rent-primary/15"
                >
                  {REPORT_REASONS.map((reason) => (
                    <option key={reason} value={reason}>
                      {reason}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-zinc-700">
                  Mô tả chi tiết
                </label>
                <textarea
                  rows={3}
                  value={reportDescription}
                  onChange={(e) => setReportDescription(e.target.value)}
                  placeholder="Mô tả thêm vấn đề bạn gặp phải..."
                  className="w-full rounded-xl border border-zinc-200 p-3.5 text-sm outline-none transition focus:border-rent-primary focus:ring-2 focus:ring-rent-primary/15"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowReportModal(false)}
                  className="rounded-full border border-zinc-200 px-5 py-2.5 text-xs font-semibold text-zinc-700 transition hover:bg-zinc-50 cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={submittingReport}
                  className="rounded-full bg-red-600 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-red-700 disabled:opacity-60 cursor-pointer"
                >
                  {submittingReport ? "Đang gửi..." : "Gửi báo cáo"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
};

export default RoomDetail;
