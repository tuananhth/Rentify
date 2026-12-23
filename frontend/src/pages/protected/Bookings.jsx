import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  cancelBookingApi,
  getBookingDetailApi,
  getMyBookingsApi,
} from "../../apis/bookingApi";
import { startChatApi } from "../../apis/chatApi";
import { useToast } from "../../hooks/useToast";
import { formatDate } from "../../utils/formatDate";

const STATUS_TABS = [
  { value: "", label: "Tất cả" },
  { value: "pending", label: "Chờ xác nhận" },
  { value: "confirmed", label: "Đã xác nhận" },
  { value: "completed", label: "Hoàn thành" },
  { value: "cancelled", label: "Đã hủy" },
  { value: "rejected", label: "Từ chối" },
];

const STATUS_CONFIG = {
  pending: {
    label: "Chờ xác nhận",
    className: "border-amber-200 bg-amber-50 text-amber-700",
  },
  confirmed: {
    label: "Đã xác nhận",
    className: "border-blue-200 bg-blue-50 text-blue-700",
  },
  completed: {
    label: "Hoàn thành",
    className: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  cancelled: {
    label: "Đã hủy",
    className: "border-gray-200 bg-gray-100 text-gray-600",
  },
  rejected: {
    label: "Từ chối",
    className: "border-red-200 bg-red-50 text-red-700",
  },
};

const formatCurrency = (price) => {
  if (typeof price !== "number") return "Liên hệ";
  return `${price.toLocaleString("vi-VN")} đ/tháng`;
};

const formatBookingDate = (dateValue) => {
  if (!dateValue) return "";
  return new Date(dateValue).toLocaleDateString("vi-VN", {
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
    const [hours, minutes] = (booking.bookingTime || "00:00").split(":").map(Number);
    date.setHours(hours || 0, minutes || 0, 0, 0);
    return date > new Date();
  }
  return false;
};

const Bookings = () => {
  const { handleShowToast } = useToast();

  const [bookings, setBookings] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 8,
    total: 0,
    totalPages: 1,
  });
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);
  const [confirmCancelBooking, setConfirmCancelBooking] = useState(null);
  const [detailBooking, setDetailBooking] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [startingChatId, setStartingChatId] = useState(null);

  const fetchBookings = useCallback(async (targetPage = page, targetStatus = statusFilter) => {
    try {
      const params = { page: targetPage, limit: 8 };
      if (targetStatus) params.status = targetStatus;

      const res = await getMyBookingsApi(params);
      if (res?.success) {
        setBookings(res.data?.bookings || []);
        setPagination(
          res.data?.pagination || {
            page: 1,
            limit: 8,
            total: 0,
            totalPages: 1,
          }
        );
      } else {
        handleShowToast(res?.message || "Không thể tải danh sách lịch hẹn", "error");
      }
    } catch (error) {
      handleShowToast(error?.message || "Không thể tải danh sách lịch hẹn", "error");
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter, handleShowToast]);

  useEffect(() => {
    let active = true;
    const params = { page, limit: 8 };
    if (statusFilter) params.status = statusFilter;

    getMyBookingsApi(params)
      .then((res) => {
        if (!active) return;
        if (res?.success) {
          setBookings(res.data?.bookings || []);
          setPagination(
            res.data?.pagination || {
              page: 1,
              limit: 8,
              total: 0,
              totalPages: 1,
            }
          );
        } else {
          handleShowToast(res?.message || "Không thể tải danh sách lịch hẹn", "error");
        }
      })
      .catch((error) => {
        if (!active) return;
        handleShowToast(error?.message || "Không thể tải danh sách lịch hẹn", "error");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [page, statusFilter, handleShowToast]);

  const handleTabChange = (value) => {
    setLoading(true);
    setStatusFilter(value);
    setPage(1);
  };

  const handleOpenDetail = async (booking) => {
    setDetailBooking(booking);
    setLoadingDetail(true);
    try {
      const res = await getBookingDetailApi(booking._id);
      if (res?.success && res.data) {
        setDetailBooking(res.data);
      }
    } catch {
      // Giữ dữ liệu hiện có nếu không lấy được bản chi tiết mới
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleConfirmCancel = async () => {
    if (!confirmCancelBooking) return;
    const bookingId = confirmCancelBooking._id;
    setCancellingId(bookingId);
    try {
      const res = await cancelBookingApi(bookingId);
      if (res?.success) {
        handleShowToast(res.message || "Hủy lịch hẹn thành công", "success");
        setConfirmCancelBooking(null);
        if (detailBooking?._id === bookingId) {
          setDetailBooking((prev) => (prev ? { ...prev, status: "cancelled" } : null));
        }
        fetchBookings();
      } else {
        handleShowToast(res?.message || "Hủy lịch hẹn thất bại", "error");
      }
    } catch (error) {
      handleShowToast(error?.message || "Hủy lịch hẹn thất bại", "error");
    } finally {
      setCancellingId(null);
    }
  };

  const handleStartChat = async (booking) => {
    const ownerId = booking.ownerId?._id || booking.ownerId;
    const roomId = booking.roomId?._id || null;
    if (!ownerId) return;

    setStartingChatId(booking._id);
    try {
      const res = await startChatApi(ownerId, roomId);
      if (res?.success && res.data?._id) {
        window.dispatchEvent(
          new CustomEvent("openFloatingChat", {
            detail: { chatId: res.data._id },
          })
        );
      } else {
        handleShowToast(res?.message || "Không thể mở cuộc trò chuyện", "error");
      }
    } catch (error) {
      handleShowToast(error?.message || "Không thể mở cuộc trò chuyện", "error");
    } finally {
      setStartingChatId(null);
    }
  };

  return (
    <main className="min-w-0 flex-1 bg-rent-background py-6">
      <div className="mx-auto w-full max-w-7xl space-y-4 px-4 md:px-6">
      <div className="rounded border border-gray-200 bg-white p-4 shadow-xs sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-4">
          <div>
            <h1 className="text-lg font-semibold text-gray-900">Lịch hẹn xem phòng</h1>
            <p className="mt-0.5 text-xs text-gray-500">
              Theo dõi và quản lý các lịch hẹn xem phòng bạn đã đặt ({pagination.total})
            </p>
          </div>
          <Link
            to="/rooms"
            className="rounded-md bg-rent-primary px-3.5 py-2 text-xs font-medium text-white transition hover:opacity-90"
          >
            Tìm phòng mới
          </Link>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {STATUS_TABS.map((tab) => {
            const active = statusFilter === tab.value;
            return (
              <button
                key={tab.value || "all"}
                type="button"
                onClick={() => handleTabChange(tab.value)}
                className={`cursor-pointer rounded-full px-3 py-1.5 text-xs font-medium transition ${
                  active
                    ? "bg-rent-primary text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="animate-pulse rounded border border-gray-200 bg-white p-4 shadow-xs"
            >
              <div className="flex gap-4">
                <div className="h-24 w-32 shrink-0 rounded bg-gray-200" />
                <div className="flex-1 space-y-2.5">
                  <div className="h-4 w-2/3 rounded bg-gray-200" />
                  <div className="h-3 w-1/2 rounded bg-gray-100" />
                  <div className="h-3 w-1/3 rounded bg-gray-100" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="rounded border border-gray-200 bg-white px-6 py-12 text-center shadow-xs">
          <div className="mx-auto mb-3 flex size-12 items-center justify-center rounded-full bg-gray-100 text-gray-400">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-6">
              <rect x="3" y="4" width="18" height="17" rx="2" />
              <path strokeLinecap="round" d="M8 2v4M16 2v4M3 10h18" />
            </svg>
          </div>
          <p className="text-sm font-medium text-gray-700">
            {statusFilter
              ? "Không có lịch hẹn nào ở trạng thái này"
              : "Bạn chưa có lịch hẹn xem phòng nào"}
          </p>
          <p className="mt-1 text-xs text-gray-400">
            Hãy khám phá các phòng trọ phù hợp và đặt lịch xem trực tiếp với chủ trọ.
          </p>
          <Link
            to="/rooms"
            className="mt-4 inline-block rounded-md bg-rent-primary px-4 py-2 text-xs font-medium text-white transition hover:opacity-90"
          >
            Khám phá phòng trọ
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {bookings.map((booking) => {
            const room = booking.roomId;
            const owner = booking.ownerId;
            const statusInfo = STATUS_CONFIG[booking.status] || {
              label: booking.status,
              className: "border-gray-200 bg-gray-100 text-gray-600",
            };
            const allowCancel = canCancelBooking(booking);

            return (
              <div
                key={booking._id}
                className="rounded border border-gray-200 bg-white p-4 shadow-xs transition hover:border-gray-300"
              >
                <div className="flex flex-col gap-4 sm:flex-row">
                  <div className="h-36 w-full shrink-0 overflow-hidden rounded bg-gray-100 sm:h-28 sm:w-40">
                    {room?.images?.[0] ? (
                      <img
                        src={room.images[0]}
                        alt={room.title || "Phòng trọ"}
                        className="size-full object-cover"
                      />
                    ) : (
                      <div className="flex size-full items-center justify-center text-xs text-gray-400">
                        Không có ảnh
                      </div>
                    )}
                  </div>

                  <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <h2 className="truncate text-sm font-semibold text-gray-900">
                          {room?.title || "Phòng không còn tồn tại"}
                        </h2>
                        <span
                          className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${statusInfo.className}`}
                        >
                          {statusInfo.label}
                        </span>
                      </div>

                      {room?.address && (
                        <p className="mt-1 truncate text-xs text-gray-500">
                          Địa chỉ: {room.address}
                        </p>
                      )}

                      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-600">
                        <span>
                          Ngày hẹn:{" "}
                          <strong className="font-medium text-gray-800">
                            {formatBookingDate(booking.bookingDate)}
                          </strong>
                        </span>
                        <span>
                          Giờ hẹn:{" "}
                          <strong className="font-medium text-gray-800">
                            {booking.bookingTime}
                          </strong>
                        </span>
                        {room?.price !== undefined && (
                          <span className="font-medium text-rent-primary">
                            {formatCurrency(room.price)}
                          </span>
                        )}
                      </div>

                      {owner && (
                        <p className="mt-1 text-xs text-gray-500">
                          Chủ trọ: <span className="font-medium text-gray-700">{owner.userName}</span>
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-2 border-t border-gray-100 pt-2.5">
                      <button
                        type="button"
                        onClick={() => handleOpenDetail(booking)}
                        className="cursor-pointer rounded border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-700 transition hover:bg-gray-50"
                      >
                        Chi tiết
                      </button>

                      {owner?._id && (
                        <button
                          type="button"
                          disabled={startingChatId === booking._id}
                          onClick={() => handleStartChat(booking)}
                          className="cursor-pointer rounded border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-medium text-rent-primary transition hover:bg-blue-100 disabled:opacity-50"
                        >
                          {startingChatId === booking._id ? "Đang mở..." : "Nhắn tin"}
                        </button>
                      )}

                      {allowCancel && (
                        <button
                          type="button"
                          disabled={cancellingId === booking._id}
                          onClick={() => setConfirmCancelBooking(booking)}
                          className="cursor-pointer rounded border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-100 disabled:opacity-50"
                        >
                          Hủy lịch
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between rounded border border-gray-200 bg-white px-4 py-3 text-xs text-gray-600 shadow-xs">
          <span>
            Trang {pagination.page} / {pagination.totalPages}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="cursor-pointer rounded border border-gray-200 px-3 py-1 font-medium hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Trước
            </button>
            <button
              type="button"
              disabled={page >= pagination.totalPages}
              onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
              className="cursor-pointer rounded border border-gray-200 px-3 py-1 font-medium hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Sau
            </button>
          </div>
        </div>
      )}

      {/* Modal chi tiết lịch hẹn */}
      {detailBooking && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
          onClick={() => setDetailBooking(null)}
        >
          <div
            className="w-full max-w-lg rounded-lg bg-white p-5 shadow-lg sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="text-base font-semibold text-gray-900">Chi tiết lịch hẹn</h3>
              <button
                type="button"
                onClick={() => setDetailBooking(null)}
                className="flex size-8 cursor-pointer items-center justify-center rounded-full text-gray-500 hover:bg-gray-100"
              >
                ×
              </button>
            </div>

            {loadingDetail ? (
              <p className="py-6 text-center text-xs text-gray-500">Đang tải thông tin...</p>
            ) : (
              <div className="space-y-3 text-xs text-gray-600">
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">Trạng thái:</span>
                  <span
                    className={`inline-flex rounded-full border px-2.5 py-0.5 font-medium ${
                      (STATUS_CONFIG[detailBooking.status] || {}).className ||
                      "border-gray-200 bg-gray-100 text-gray-600"
                    }`}
                  >
                    {(STATUS_CONFIG[detailBooking.status] || {}).label || detailBooking.status}
                  </span>
                </div>

                <div className="flex justify-between gap-4">
                  <span className="shrink-0 text-gray-500">Phòng trọ:</span>
                  <span className="text-right font-medium text-gray-900">
                    {detailBooking.roomId?.title || "Không xác định"}
                  </span>
                </div>

                {detailBooking.roomId?.address && (
                  <div className="flex justify-between gap-4">
                    <span className="shrink-0 text-gray-500">Địa chỉ:</span>
                    <span className="text-right text-gray-800">
                      {detailBooking.roomId.address}
                    </span>
                  </div>
                )}

                <div className="flex justify-between gap-4">
                  <span className="text-gray-500">Thời gian xem:</span>
                  <span className="font-medium text-gray-900">
                    {formatBookingDate(detailBooking.bookingDate)} lúc {detailBooking.bookingTime}
                  </span>
                </div>

                {detailBooking.ownerId && (
                  <div className="flex justify-between gap-4">
                    <span className="text-gray-500">Chủ trọ:</span>
                    <span className="text-right text-gray-800">
                      {detailBooking.ownerId.userName} ({detailBooking.ownerId.email})
                    </span>
                  </div>
                )}

                <div className="flex justify-between gap-4">
                  <span className="text-gray-500">Ghi chú:</span>
                  <span className="text-right text-gray-800">
                    {detailBooking.note || "Không có ghi chú"}
                  </span>
                </div>

                {detailBooking.createdAt && (
                  <div className="flex justify-between gap-4">
                    <span className="text-gray-500">Ngày tạo:</span>
                    <span className="text-gray-700">{formatDate(detailBooking.createdAt)}</span>
                  </div>
                )}
              </div>
            )}

            <div className="mt-5 flex justify-end gap-2 border-t border-gray-100 pt-3">
              {canCancelBooking(detailBooking) && (
                <button
                  type="button"
                  onClick={() => setConfirmCancelBooking(detailBooking)}
                  className="cursor-pointer rounded border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-medium text-red-600 hover:bg-red-100"
                >
                  Hủy lịch hẹn
                </button>
              )}
              <button
                type="button"
                onClick={() => setDetailBooking(null)}
                className="cursor-pointer rounded bg-gray-100 px-4 py-2 text-xs font-medium text-gray-700 hover:bg-gray-200"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal xác nhận hủy lịch */}
      {confirmCancelBooking && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
          onClick={() => !cancellingId && setConfirmCancelBooking(null)}
        >
          <div
            className="w-full max-w-sm rounded-lg bg-white p-5 shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-semibold text-gray-900">Xác nhận hủy lịch hẹn</h3>
            <p className="mt-2 text-xs leading-relaxed text-gray-600">
              Bạn có chắc chắn muốn hủy lịch hẹn xem phòng{" "}
              <strong>{confirmCancelBooking.roomId?.title || ""}</strong> vào ngày{" "}
              <strong>{formatBookingDate(confirmCancelBooking.bookingDate)}</strong> lúc{" "}
              <strong>{confirmCancelBooking.bookingTime}</strong>?
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                disabled={Boolean(cancellingId)}
                onClick={() => setConfirmCancelBooking(null)}
                className="cursor-pointer rounded border border-gray-300 px-3.5 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                Quay lại
              </button>
              <button
                type="button"
                disabled={Boolean(cancellingId)}
                onClick={handleConfirmCancel}
                className="cursor-pointer rounded bg-red-600 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-red-700 disabled:opacity-50"
              >
                {cancellingId ? "Đang hủy..." : "Xác nhận hủy"}
              </button>
            </div>
          </div>
        </div>
      )}
      </div>
    </main>
  );
};

export default Bookings;
