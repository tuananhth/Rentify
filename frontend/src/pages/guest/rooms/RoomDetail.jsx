import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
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
import { startChatApi } from "../../../apis/chatApi";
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

  const handleStartChat = async () => {
    if (!isLoggedIn) return requireLogin();
    const ownerId = room?.ownerId?._id || room?.ownerId;
    if (!ownerId) return;
    if (ownerId === info?._id) {
      handleShowToast("Đây là phòng trọ do bạn đăng tải", "info");
      return;
    }

    try {
      const res = await startChatApi(ownerId, room._id);
      if (res?.success) {
        window.dispatchEvent(
          new CustomEvent("openFloatingChat", {
            detail: { chatId: res.data?._id },
          })
        );
      } else {
        handleShowToast(res?.message || "Không thể tạo cuộc trò chuyện", "error");
      }
    } catch (err) {
      handleShowToast(err?.message || "Không thể tạo cuộc trò chuyện", "error");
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
      <div className="mx-auto w-full max-w-7xl px-4 py-10 md:px-6">
        <div className="animate-pulse space-y-6">
          <div className="h-5 w-48 rounded bg-slate-200" />
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="h-80 rounded-lg bg-slate-200 lg:col-span-2" />
            <div className="h-80 rounded-lg bg-slate-200" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !room) {
    return (
      <div className="mx-auto flex max-w-2xl flex-col items-center justify-center gap-4 px-4 py-20 text-center">
        <h1 className="text-xl font-bold text-rent-text">
          Không tìm thấy phòng trọ
        </h1>
        <p className="text-sm text-rent-text-secondary">
          {error || "Tin đăng có thể đã bị xóa hoặc không tồn tại."}
        </p>
        <Link
          to="/rooms"
          className="rounded-md bg-rent-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-rent-primary-hover"
        >
          Quay lại danh sách phòng
        </Link>
      </div>
    );
  }

  const images = Array.isArray(room.images) ? room.images : [];
  const activeImage = images[activeImageIdx] || "";
  const statusInfo = ROOM_STATUS_MAP[room.status] || ROOM_STATUS_MAP.available;
  const owner = room.ownerId || {};
  const ownerInitial = owner.userName?.trim()?.charAt(0)?.toUpperCase() || "C";
  const isOwner = owner._id && info?._id && owner._id === info._id;

  return (
    <div className="w-full bg-rent-background py-6">
      <div className="mx-auto w-full max-w-7xl px-4 md:px-6">
        {/* Breadcrumb */}
        <nav className="mb-4 flex items-center gap-2 text-xs text-rent-text-secondary">
          <Link to="/" className="hover:text-rent-primary">
            Trang chủ
          </Link>
          <span>/</span>
          <Link to="/rooms" className="hover:text-rent-primary">
            Phòng trọ
          </Link>
          <span>/</span>
          <span className="line-clamp-1 font-medium text-rent-text">
            {room.title}
          </span>
        </nav>

        <div className="space-y-6">
          {/* Gallery + Thông tin + Đánh giá */}
          <div className="space-y-6">
            {/* Gallery ảnh & Thông tin chi tiết */}
            <div className="overflow-hidden rounded-lg border border-rent-border bg-rent-surface">
              <div className="p-3 pb-0">
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-md bg-rent-background">
                  {activeImage ? (
                    <img
                      src={activeImage}
                      alt={room.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-sm text-rent-muted">
                      Chưa có hình ảnh cho phòng này
                    </div>
                  )}
                  <span
                    className={`absolute left-3 top-3 rounded border px-2.5 py-1 text-xs font-semibold shadow-xs ${statusInfo.className}`}
                  >
                    {statusInfo.label}
                  </span>
                </div>

                {images.length > 1 && (
                  <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
                    {images.map((img, idx) => (
                      <button
                        key={img + idx}
                        type="button"
                        onClick={() => setActiveImageIdx(idx)}
                        className={`h-16 w-24 shrink-0 overflow-hidden rounded border-2 transition ${
                          idx === activeImageIdx
                            ? "border-rent-primary"
                            : "border-transparent opacity-70 hover:opacity-100"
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

              <div className="p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                {room.categoryId?.name && (
                  <span className="rounded bg-rent-secondary px-2.5 py-1 text-xs font-semibold text-rent-primary">
                    {room.categoryId.name}
                  </span>
                )}
                <span className="text-xs text-rent-text-secondary">
                  Đăng ngày {formatDate(room.createdAt)}
                </span>
              </div>

              <h1 className="mt-3 text-xl font-bold text-rent-text sm:text-2xl">
                {room.title}
              </h1>

              <p className="mt-2 flex items-start gap-1.5 text-sm text-rent-text-secondary">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="mt-0.5 size-4 shrink-0 text-rent-primary"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
                <span>{room.address}</span>
              </p>

              <div className="mt-4 grid grid-cols-2 gap-4 rounded-md border border-rent-border bg-rent-background p-4 sm:grid-cols-3">
                <div>
                  <span className="text-xs text-rent-text-secondary">Giá thuê</span>
                  <p className="mt-0.5 text-lg font-bold text-rent-primary">
                    {formatRoomPrice(room.price)}
                  </p>
                </div>
                <div>
                  <span className="text-xs text-rent-text-secondary">Diện tích</span>
                  <p className="mt-0.5 text-lg font-bold text-rent-text">
                    {room.area} m²
                  </p>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <span className="text-xs text-rent-text-secondary">Đánh giá</span>
                  <p className="mt-0.5 text-lg font-bold text-amber-600">
                    {reviews.length > 0 ? `${avgRating} ★ (${reviews.length})` : "Chưa có"}
                  </p>
                </div>
              </div>

              <div className="mt-6">
                <h2 className="text-base font-semibold text-rent-text">
                  Mô tả chi tiết
                </h2>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-rent-text-secondary">
                  {room.description}
                </p>
              </div>

              {Array.isArray(room.utilities) && room.utilities.length > 0 && (
                <div className="mt-6">
                  <h2 className="text-base font-semibold text-rent-text">
                    Tiện ích đi kèm
                  </h2>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {room.utilities.map((item) => (
                      <span
                        key={item}
                        className="inline-flex items-center gap-1.5 rounded-md border border-rent-border bg-rent-background px-3 py-1.5 text-xs font-medium text-rent-text"
                      >
                        <span className="size-1.5 rounded-full bg-rent-primary" />
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Chủ trọ & Các nút hành động */}
              <div className="mt-6 flex flex-col gap-4 border-t border-rent-border pt-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-3">
                  {owner.avatar ? (
                    <img
                      src={owner.avatar}
                      alt={owner.userName}
                      className="size-11 shrink-0 rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-rent-secondary text-sm font-bold text-rent-primary">
                      {ownerInitial}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="text-xs text-rent-text-secondary">Chủ trọ</p>
                    <p className="truncate text-sm font-bold text-rent-text">
                      {owner.userName || "Chủ nhà"}
                    </p>
                    {owner.phone && (
                      <p className="text-xs font-medium text-rent-primary">
                        {owner.phone}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {!isOwner && (
                    <>
                      <button
                        type="button"
                        disabled={room.status !== "available"}
                        onClick={() =>
                          isLoggedIn ? setShowBookingModal(true) : requireLogin()
                        }
                        className="cursor-pointer rounded-md bg-rent-primary px-4 py-2 text-sm font-semibold text-white transition hover:bg-rent-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {room.status === "available"
                          ? "Đặt lịch xem phòng"
                          : "Phòng hiện không trống"}
                      </button>

                      <button
                        type="button"
                        onClick={handleStartChat}
                        className="cursor-pointer rounded-md border border-rent-primary bg-rent-surface px-4 py-2 text-sm font-semibold text-rent-primary transition hover:bg-rent-secondary/50"
                      >
                        Chat ngay
                      </button>
                    </>
                  )}

                  <button
                    type="button"
                    disabled={togglingFav}
                    onClick={handleToggleFavorite}
                    className={`cursor-pointer rounded-md border px-3.5 py-2 text-sm font-semibold transition ${
                      isFavorite
                        ? "border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100"
                        : "border-rent-border bg-rent-surface text-rent-text hover:border-rent-primary hover:text-rent-primary"
                    }`}
                  >
                    {isFavorite ? "♥ Đã lưu" : "♡ Lưu yêu thích"}
                  </button>

                  {!isOwner && (
                    <button
                      type="button"
                      onClick={() =>
                        isLoggedIn ? setShowReportModal(true) : requireLogin()
                      }
                      className="cursor-pointer rounded-md px-3 py-2 text-xs font-medium text-rent-text-secondary transition hover:bg-red-50 hover:text-red-600"
                    >
                      Báo cáo
                    </button>
                  )}
                </div>
              </div>
              </div>
            </div>

            {/* Đánh giá */}
            <div className="rounded-lg border border-rent-border bg-rent-surface p-5 sm:p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-rent-text">
                  Đánh giá ({reviews.length})
                </h2>
                {reviews.length > 0 && (
                  <span className="text-sm font-semibold text-amber-600">
                    {avgRating} / 5.0 ★
                  </span>
                )}
              </div>

              <form onSubmit={handleSubmitReview} className="mt-4 space-y-3 border-b border-rent-border pb-5">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-rent-text-secondary">
                    Chấm điểm:
                  </span>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRatingInput(star)}
                        className={`text-lg transition ${
                          star <= ratingInput ? "text-amber-400" : "text-slate-300"
                        }`}
                      >
                        ★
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
                  className="w-full rounded-md border border-rent-border bg-rent-background p-3 text-sm text-rent-text outline-none focus:border-rent-primary focus:bg-rent-surface"
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="rounded-md bg-rent-primary px-4 py-2 text-xs font-semibold text-white transition hover:bg-rent-primary-hover disabled:opacity-60"
                  >
                    {submittingReview ? "Đang gửi..." : "Gửi đánh giá"}
                  </button>
                </div>
              </form>

              <div className="mt-4 space-y-4">
                {reviews.length === 0 ? (
                  <p className="text-center text-xs text-rent-text-secondary py-4">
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
                        className="border-b border-rent-border pb-3 last:border-b-0 last:pb-0"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <div className="flex size-8 items-center justify-center rounded-full bg-rent-secondary text-xs font-bold text-rent-primary">
                              {reviewer.avatar ? (
                                <img
                                  src={reviewer.avatar}
                                  alt={reviewer.userName}
                                  className="h-full w-full rounded-full object-cover"
                                />
                              ) : (
                                reviewer.userName?.charAt(0)?.toUpperCase() || "U"
                              )}
                            </div>
                            <div>
                              <p className="text-xs font-semibold text-rent-text">
                                {reviewer.userName || "Người dùng"}
                              </p>
                              <p className="text-[11px] text-amber-500">
                                {"★".repeat(Number(rev.rating || 5))}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-[11px] text-rent-muted">
                              {formatDate(rev.createdAt)}
                            </span>
                            {isOwnReview && (
                              <button
                                type="button"
                                onClick={() => handleDeleteReview(rev._id)}
                                className="text-[11px] font-medium text-red-600 hover:underline"
                              >
                                Xóa
                              </button>
                            )}
                          </div>
                        </div>
                        <p className="mt-2 text-sm text-rent-text-secondary">
                          {rev.comment}
                        </p>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal đặt lịch xem phòng */}
      {showBookingModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-lg border border-rent-border bg-rent-surface p-6 shadow-xl">
            <h3 className="text-base font-bold text-rent-text">
              Đặt lịch xem phòng
            </h3>
            <p className="mt-1 line-clamp-1 text-xs text-rent-text-secondary">
              {room.title}
            </p>
            <form onSubmit={handleSubmitBooking} className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-rent-text">
                  Ngày xem phòng
                </label>
                <input
                  type="date"
                  required
                  min={new Date().toISOString().split("T")[0]}
                  value={bookingDate}
                  onChange={(e) => setBookingDate(e.target.value)}
                  className="h-10 w-full rounded-md border border-rent-border px-3 text-sm outline-none focus:border-rent-primary"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-rent-text">
                  Giờ dự kiến
                </label>
                <input
                  type="time"
                  required
                  value={bookingTime}
                  onChange={(e) => setBookingTime(e.target.value)}
                  className="h-10 w-full rounded-md border border-rent-border px-3 text-sm outline-none focus:border-rent-primary"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-rent-text">
                  Ghi chú cho chủ trọ
                </label>
                <textarea
                  rows={3}
                  value={bookingNote}
                  onChange={(e) => setBookingNote(e.target.value)}
                  placeholder="Ví dụ: Mình muốn xem phòng vào buổi sáng..."
                  className="w-full rounded-md border border-rent-border p-3 text-sm outline-none focus:border-rent-primary"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowBookingModal(false)}
                  className="rounded-md border border-rent-border px-4 py-2 text-xs font-medium text-rent-text"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={submittingBooking}
                  className="rounded-md bg-rent-primary px-4 py-2 text-xs font-semibold text-white hover:bg-rent-primary-hover disabled:opacity-60"
                >
                  {submittingBooking ? "Đang gửi..." : "Xác nhận đặt lịch"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal báo cáo */}
      {showReportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-lg border border-rent-border bg-rent-surface p-6 shadow-xl">
            <h3 className="text-base font-bold text-rent-text">
              Báo cáo tin đăng
            </h3>
            <form onSubmit={handleSubmitReport} className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-rent-text">
                  Lý do báo cáo
                </label>
                <select
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  className="h-10 w-full rounded-md border border-rent-border px-3 text-sm outline-none focus:border-rent-primary"
                >
                  {REPORT_REASONS.map((reason) => (
                    <option key={reason} value={reason}>
                      {reason}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-rent-text">
                  Mô tả chi tiết
                </label>
                <textarea
                  rows={3}
                  value={reportDescription}
                  onChange={(e) => setReportDescription(e.target.value)}
                  placeholder="Mô tả thêm vấn đề bạn gặp phải..."
                  className="w-full rounded-md border border-rent-border p-3 text-sm outline-none focus:border-rent-primary"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowReportModal(false)}
                  className="rounded-md border border-rent-border px-4 py-2 text-xs font-medium text-rent-text"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={submittingReport}
                  className="rounded-md bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60"
                >
                  {submittingReport ? "Đang gửi..." : "Gửi báo cáo"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default RoomDetail;
