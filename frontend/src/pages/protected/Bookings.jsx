import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  ImageOff,
  Loader2,
  MapPin,
  StickyNote,
  UserRound,
  X,
  XCircle,
} from "lucide-react";
import {
  cancelBookingApi,
  getBookingDetailApi,
  getMyBookingsApi,
} from "../../apis/bookingApi";
import { useToast } from "../../hooks/useToast";
import { formatDate } from "../../utils/formatDate";
import { formatRoomPrice } from "../../utils/room";

const LIMIT = 8;
const SKELETON_SLOTS = [1, 2, 3, 4];

const STATUS_TABS = [
  { key: "", label: "Tất cả" },
  { key: "pending", label: "Chờ xác nhận" },
  { key: "confirmed", label: "Đã xác nhận" },
  { key: "completed", label: "Hoàn tất" },
  { key: "cancelled", label: "Đã hủy" },
  { key: "rejected", label: "Từ chối" },
];

const BOOKING_STATUS_MAP = {
  pending: {
    label: "Chờ xác nhận",
    className: "border-amber-200 bg-amber-50 text-amber-700",
  },
  confirmed: {
    label: "Đã xác nhận",
    className: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  completed: {
    label: "Hoàn tất",
    className: "border-blue-200 bg-blue-50 text-blue-700",
  },
  cancelled: {
    label: "Đã hủy",
    className: "border-zinc-200 bg-zinc-100 text-zinc-600",
  },
  rejected: {
    label: "Từ chối",
    className: "border-red-200 bg-red-50 text-red-600",
  },
};

const formatBookingDay = (dateString) => {
  if (!dateString) return "—";
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
};

const canCancelBooking = (booking) => {
  if (!booking) return false;
  if (booking.status === "pending") return true;
  if (booking.status === "confirmed") {
    const date = new Date(booking.bookingDate);
    if (Number.isNaN(date.getTime()) || !booking.bookingTime) return false;
    const [hours, minutes] = booking.bookingTime.split(":").map(Number);
    date.setHours(hours, minutes, 0, 0);
    return date > new Date();
  }
  return false;
};

const Bookings = () => {
  const { handleShowToast } = useToast();

  const [bookings, setBookings] = useState([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: LIMIT,
    total: 0,
    totalPages: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedBooking, setSelectedBooking] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const params = { page, limit: LIMIT };
      if (statusFilter) params.status = statusFilter;

      const res = await getMyBookingsApi(params);
      if (res?.success) {
        setBookings(res.data?.bookings || []);
        setPagination(
          res.data?.pagination || {
            page,
            limit: LIMIT,
            total: 0,
            totalPages: 0,
          }
        );
      } else {
        setError(res?.message || "Không thể tải danh sách lịch xem phòng.");
      }
    } catch (err) {
      console.error(err);
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Đã có lỗi xảy ra khi tải danh sách lịch xem phòng."
      );
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter]);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const handleStatusChange = (status) => {
    if (status === statusFilter) return;
    setStatusFilter(status);
    setPage(1);
  };

  const handleOpenDetail = async (booking) => {
    setSelectedBooking(booking);
    setDetailLoading(true);

    try {
      const res = await getBookingDetailApi(booking._id);
      if (res?.success && res.data) {
        setSelectedBooking(res.data);
      }
    } catch (err) {
      console.error(err);
      handleShowToast(
        err?.response?.data?.message ||
          err?.message ||
          "Không thể tải chi tiết lịch đặt mới nhất.",
        "error"
      );
    } finally {
      setDetailLoading(false);
    }
  };

  const handleConfirmCancel = async () => {
    if (!cancelTarget?._id || cancellingId) return;
    const targetId = cancelTarget._id;
    setCancellingId(targetId);

    try {
      const res = await cancelBookingApi(targetId);
      if (res?.success) {
        handleShowToast(res.message || "Hủy lịch đặt thành công.", "success");
        setCancelTarget(null);
        setSelectedBooking((prev) =>
          prev?._id === targetId ? { ...prev, status: "cancelled" } : prev
        );
        if (statusFilter && statusFilter !== "cancelled") {
          setBookings((prev) => prev.filter((item) => item._id !== targetId));
          setPagination((prev) => ({
            ...prev,
            total: Math.max(0, prev.total - 1),
          }));
        } else {
          setBookings((prev) =>
            prev.map((item) =>
              item._id === targetId ? { ...item, status: "cancelled" } : item
            )
          );
        }
      } else {
        handleShowToast(res?.message || "Hủy lịch đặt thất bại.", "error");
      }
    } catch (err) {
      console.error(err);
      handleShowToast(
        err?.response?.data?.message || err?.message || "Hủy lịch đặt thất bại.",
        "error"
      );
    } finally {
      setCancellingId(null);
    }
  };

  const totalPages = pagination.totalPages || 0;

  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-[22px] font-bold tracking-tight text-zinc-950">
          Lịch xem phòng
        </h1>

        <nav className="flex items-center gap-1.5 text-[13px] text-zinc-400">
          <span>Rentify</span>
          <ChevronRight className="size-3.5 text-zinc-300" />
          <span className="font-medium text-zinc-800">Lịch xem phòng</span>
        </nav>
      </div>

      {/* Main container */}
      <section className="rounded-2xl border border-zinc-200/80 bg-white p-4 sm:p-6">
        {/* Status filter tabs */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-zinc-100 pb-4">
          <div className="flex flex-wrap items-center gap-2">
            {STATUS_TABS.map((tab) => {
              const active = statusFilter === tab.key;
              return (
                <button
                  key={tab.key || "all"}
                  type="button"
                  onClick={() => handleStatusChange(tab.key)}
                  className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                    active
                      ? "border-zinc-950 bg-zinc-950 text-white"
                      : "border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:bg-zinc-50 hover:text-zinc-900"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {!loading && !error && (
            <span className="text-xs font-medium text-zinc-400">
              Tổng cộng{" "}
              <span className="font-semibold text-zinc-700">
                {pagination.total}
              </span>{" "}
              lịch hẹn
            </span>
          )}
        </div>

        {/* Content */}
        {loading ? (
          <div className="space-y-3">
            {SKELETON_SLOTS.map((slot) => (
              <div
                key={slot}
                className="flex animate-pulse flex-col gap-4 rounded-2xl border border-zinc-100 p-4 sm:flex-row sm:items-center"
              >
                <div className="h-24 w-full shrink-0 rounded-xl bg-zinc-200/70 sm:w-36" />
                <div className="flex-1 space-y-2.5">
                  <div className="h-4 w-28 rounded-full bg-zinc-200/80" />
                  <div className="h-4 w-2/3 rounded bg-zinc-200/80" />
                  <div className="h-3.5 w-1/2 rounded bg-zinc-100" />
                  <div className="h-3.5 w-1/3 rounded bg-zinc-100" />
                </div>
                <div className="flex gap-2 sm:flex-col">
                  <div className="h-8 w-24 rounded-xl bg-zinc-100" />
                  <div className="h-8 w-24 rounded-xl bg-zinc-100" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-zinc-200 bg-zinc-50/50 px-6 py-16 text-center">
            <p className="text-sm font-medium text-red-600">{error}</p>
            <button
              type="button"
              onClick={fetchBookings}
              className="cursor-pointer rounded-full border border-zinc-200 bg-white px-5 py-2 text-xs font-semibold text-zinc-800 transition hover:border-rent-primary hover:text-rent-primary"
            >
              Thử lại
            </button>
          </div>
        ) : bookings.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-zinc-200 bg-zinc-50/50 px-6 py-16 text-center">
            <p className="text-base font-bold text-zinc-950">
              {statusFilter
                ? "Không có lịch xem phòng nào ở trạng thái này"
                : "Chưa có lịch xem phòng nào"}
            </p>
            <p className="max-w-sm text-sm text-zinc-500">
              {statusFilter
                ? "Hãy chọn bộ lọc trạng thái khác để xem toàn bộ lịch hẹn của bạn."
                : "Hãy tìm phòng trọ ưng ý và đặt lịch hẹn xem phòng trực tiếp với chủ trọ."}
            </p>
            {statusFilter ? (
              <button
                type="button"
                onClick={() => handleStatusChange("")}
                className="mt-1 cursor-pointer rounded-full border border-zinc-200 bg-white px-5 py-2 text-xs font-semibold text-zinc-800 transition hover:bg-zinc-50"
              >
                Xem tất cả
              </button>
            ) : (
              <Link
                to="/rooms"
                className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-zinc-950 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-zinc-800"
              >
                Khám phá phòng trọ
                <ArrowRight className="size-3.5" />
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-3.5">
            {bookings.map((booking) => {
              const room = booking.roomId;
              const owner = booking.ownerId;
              const coverImage = room?.images?.[0];
              const statusInfo =
                BOOKING_STATUS_MAP[booking.status] || BOOKING_STATUS_MAP.pending;
              const cancellable = canCancelBooking(booking);
              const isCancelling = cancellingId === booking._id;

              return (
                <article
                  key={booking._id}
                  className="group flex flex-col gap-4 rounded-2xl border border-zinc-200/80 bg-white p-4 sm:flex-row sm:items-start"
                >
                  {/* Thumbnail */}
                  <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden rounded-xl bg-zinc-100 sm:h-28 sm:w-40 sm:aspect-auto">
                    {room?._id ? (
                      <Link to={`/rooms/${room._id}`} className="block h-full w-full">
                        {coverImage ? (
                          <img
                            src={coverImage}
                            alt={room.title}
                            loading="lazy"
                            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full w-full flex-col items-center justify-center gap-1 text-zinc-400">
                            <ImageOff className="size-6 text-zinc-300" />
                            <span className="text-[11px]">Không có ảnh</span>
                          </div>
                        )}
                      </Link>
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center gap-1 text-zinc-400">
                        <ImageOff className="size-6 text-zinc-300" />
                        <span className="text-[11px]">Phòng đã xóa</span>
                      </div>
                    )}
                  </div>

                  {/* Body */}
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusInfo.className}`}
                      >
                        {statusInfo.label}
                      </span>
                      {room?.price !== undefined && (
                        <span className="text-sm font-extrabold text-rent-primary">
                          {formatRoomPrice(room.price)}
                        </span>
                      )}
                      {room?.area && (
                        <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[11px] font-semibold text-zinc-600">
                          {room.area} m²
                        </span>
                      )}
                    </div>

                    {room?._id ? (
                      <Link
                        to={`/rooms/${room._id}`}
                        className="line-clamp-1 text-[15px] font-bold text-zinc-950 transition hover:text-rent-primary"
                      >
                        {room.title}
                      </Link>
                    ) : (
                      <p className="text-[15px] font-bold text-zinc-500">
                        Phòng không còn tồn tại
                      </p>
                    )}

                    {room?.address && (
                      <div className="flex items-start gap-1.5 text-xs text-zinc-500">
                        <MapPin className="mt-0.5 size-3.5 shrink-0 text-zinc-400" />
                        <span className="line-clamp-1">{room.address}</span>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-0.5 text-xs text-zinc-600">
                      <span className="inline-flex items-center gap-1.5 font-medium text-zinc-800">
                        <CalendarDays className="size-3.5 text-rent-primary" />
                        {formatBookingDay(booking.bookingDate)}
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-medium text-zinc-800">
                        <Clock className="size-3.5 text-rent-primary" />
                        {booking.bookingTime}
                      </span>
                      {owner && (
                        <span className="inline-flex items-center gap-1.5 text-zinc-500">
                          <UserRound className="size-3.5 text-zinc-400" />
                          Chủ trọ:{" "}
                          <span className="font-medium text-zinc-700">
                            {owner.userName || owner.email}
                          </span>
                        </span>
                      )}
                    </div>

                    {booking.note && (
                      <div className="flex items-start gap-1.5 rounded-xl bg-zinc-50 px-3 py-2 text-xs text-zinc-600">
                        <StickyNote className="mt-0.5 size-3.5 shrink-0 text-zinc-400" />
                        <span className="line-clamp-2">{booking.note}</span>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex shrink-0 items-center gap-2 border-t border-zinc-100 pt-3 sm:flex-col sm:items-stretch sm:border-t-0 sm:pt-0">
                    <button
                      type="button"
                      onClick={() => handleOpenDetail(booking)}
                      className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-800 transition hover:border-rent-primary hover:text-rent-primary sm:flex-none"
                    >
                      <Eye className="size-3.5" />
                      Chi tiết
                    </button>

                    {cancellable && (
                      <button
                        type="button"
                        onClick={() => setCancelTarget(booking)}
                        disabled={isCancelling}
                        className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-red-50/70 px-3.5 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60 sm:flex-none"
                      >
                        {isCancelling ? (
                          <Loader2 className="size-3.5 animate-spin" />
                        ) : (
                          <XCircle className="size-3.5" />
                        )}
                        Hủy lịch
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {!loading && !error && totalPages > 1 && (
          <div className="mt-6 flex items-center justify-center gap-2 border-t border-zinc-100 pt-5">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-700 transition hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="size-3.5" />
              Trước
            </button>

            <span className="px-3 text-xs font-medium text-zinc-500">
              Trang{" "}
              <span className="font-bold text-zinc-900">{page}</span> /{" "}
              {totalPages}
            </span>

            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-700 transition hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Sau
              <ChevronRight className="size-3.5" />
            </button>
          </div>
        )}
      </section>

      {/* Detail Modal */}
      {selectedBooking && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/40 p-4 backdrop-blur-[1px]"
          onClick={() => setSelectedBooking(null)}
        >
          <div
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-zinc-100 px-5 py-4">
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-zinc-950">
                  Chi tiết lịch xem phòng
                </h2>
                {detailLoading && (
                  <Loader2 className="size-4 animate-spin text-rent-primary" />
                )}
              </div>
              <button
                type="button"
                onClick={() => setSelectedBooking(null)}
                aria-label="Đóng"
                className="flex size-8 cursor-pointer items-center justify-center rounded-lg text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="space-y-4 p-5">
              {/* Status */}
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-zinc-500">
                  Trạng thái
                </span>
                <span
                  className={`rounded-full border px-3 py-0.5 text-xs font-semibold ${
                    (
                      BOOKING_STATUS_MAP[selectedBooking.status] ||
                      BOOKING_STATUS_MAP.pending
                    ).className
                  }`}
                >
                  {
                    (
                      BOOKING_STATUS_MAP[selectedBooking.status] ||
                      BOOKING_STATUS_MAP.pending
                    ).label
                  }
                </span>
              </div>

              {/* Room preview */}
              <div className="flex gap-3 rounded-xl border border-zinc-100 bg-zinc-50/70 p-3">
                <div className="h-20 w-28 shrink-0 overflow-hidden rounded-lg bg-zinc-200">
                  {selectedBooking.roomId?.images?.[0] ? (
                    <img
                      src={selectedBooking.roomId.images[0]}
                      alt={selectedBooking.roomId.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-zinc-400">
                      <ImageOff className="size-5" />
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="line-clamp-2 text-sm font-bold text-zinc-950">
                    {selectedBooking.roomId?.title || "Phòng không còn tồn tại"}
                  </p>
                  {selectedBooking.roomId?.price !== undefined && (
                    <p className="text-sm font-extrabold text-rent-primary">
                      {formatRoomPrice(selectedBooking.roomId.price)}
                    </p>
                  )}
                  {selectedBooking.roomId?.address && (
                    <p className="line-clamp-1 text-xs text-zinc-500">
                      {selectedBooking.roomId.address}
                    </p>
                  )}
                </div>
              </div>

              {/* Info grid */}
              <div className="grid grid-cols-1 gap-3 rounded-xl border border-zinc-100 p-4 text-xs sm:grid-cols-2">
                <div>
                  <p className="text-zinc-400">Ngày xem phòng</p>
                  <p className="mt-0.5 font-semibold text-zinc-900">
                    {formatBookingDay(selectedBooking.bookingDate)}
                  </p>
                </div>
                <div>
                  <p className="text-zinc-400">Giờ hẹn</p>
                  <p className="mt-0.5 font-semibold text-zinc-900">
                    {selectedBooking.bookingTime || "—"}
                  </p>
                </div>
                <div>
                  <p className="text-zinc-400">Chủ trọ</p>
                  <p className="mt-0.5 font-semibold text-zinc-900">
                    {selectedBooking.ownerId?.userName || "—"}
                  </p>
                </div>
                <div>
                  <p className="text-zinc-400">Email chủ trọ</p>
                  <p className="mt-0.5 truncate font-semibold text-zinc-900">
                    {selectedBooking.ownerId?.email || "—"}
                  </p>
                </div>
                <div className="sm:col-span-2">
                  <p className="text-zinc-400">Thời gian tạo yêu cầu</p>
                  <p className="mt-0.5 font-medium text-zinc-700">
                    {selectedBooking.createdAt
                      ? formatDate(selectedBooking.createdAt)
                      : "—"}
                  </p>
                </div>
              </div>

              {/* Note */}
              <div>
                <p className="mb-1 text-xs font-medium text-zinc-500">Ghi chú</p>
                <div className="rounded-xl border border-zinc-100 bg-zinc-50/70 px-3.5 py-2.5 text-xs text-zinc-700">
                  {selectedBooking.note || "Không có ghi chú."}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 border-t border-zinc-100 bg-zinc-50/50 px-5 py-3.5">
              {selectedBooking.roomId?._id && (
                <Link
                  to={`/rooms/${selectedBooking.roomId._id}`}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-4 py-2 text-xs font-semibold text-zinc-800 transition hover:border-rent-primary hover:text-rent-primary"
                >
                  Xem phòng
                  <ArrowRight className="size-3.5" />
                </Link>
              )}

              {canCancelBooking(selectedBooking) && (
                <button
                  type="button"
                  onClick={() => setCancelTarget(selectedBooking)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-red-700"
                >
                  <XCircle className="size-3.5" />
                  Hủy lịch
                </button>
              )}

              <button
                type="button"
                onClick={() => setSelectedBooking(null)}
                className="cursor-pointer rounded-xl bg-zinc-950 px-4 py-2 text-xs font-semibold text-white transition hover:bg-zinc-800"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cancel Confirm Modal */}
      {cancelTarget && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-zinc-950/40 p-4 backdrop-blur-[1px]"
          onClick={() => !cancellingId && setCancelTarget(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex size-11 items-center justify-center rounded-full bg-red-50 text-red-600">
              <XCircle className="size-5" />
            </div>
            <h3 className="text-base font-bold text-zinc-950">
              Xác nhận hủy lịch xem phòng?
            </h3>
            <p className="mt-1.5 text-sm text-zinc-500">
              Bạn có chắc muốn hủy lịch hẹn xem{" "}
              <span className="font-semibold text-zinc-800">
                {cancelTarget.roomId?.title || "phòng này"}
              </span>{" "}
              vào{" "}
              <span className="font-semibold text-zinc-800">
                {formatBookingDay(cancelTarget.bookingDate)} lúc{" "}
                {cancelTarget.bookingTime}
              </span>
              ? Hành động này không thể hoàn tác.
            </p>

            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                disabled={Boolean(cancellingId)}
                onClick={() => setCancelTarget(null)}
                className="cursor-pointer rounded-xl border border-zinc-200 bg-white px-4 py-2 text-xs font-semibold text-zinc-700 transition hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Giữ lại
              </button>
              <button
                type="button"
                disabled={Boolean(cancellingId)}
                onClick={handleConfirmCancel}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {cancellingId && <Loader2 className="size-3.5 animate-spin" />}
                Xác nhận hủy
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Bookings;
