import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Bell,
  Building2,
  CalendarCheck,
  Check,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  Loader2,
  MessageSquare,
  Trash2,
} from "lucide-react";
import {
  deleteAllNotificationsApi,
  deleteNotificationApi,
  getMyNotificationsApi,
  getUnreadNotificationCountApi,
  markAllNotificationsAsReadApi,
  markNotificationAsReadApi,
} from "../../apis/notificationsApi";
import { useToast } from "../../hooks/useToast";
import { formatDate } from "../../utils/formatDate";
import { socket } from "../../utils/socket";

const LIMIT = 10;
const SKELETON_SLOTS = [1, 2, 3, 4, 5];

const TYPE_META = {
  booking: {
    label: "Đặt lịch",
    icon: CalendarCheck,
    iconWrap: "bg-blue-50 text-rent-primary border-blue-100",
    badge: "bg-blue-50 text-rent-primary",
  },
  message: {
    label: "Tin nhắn",
    icon: MessageSquare,
    iconWrap: "bg-emerald-50 text-emerald-600 border-emerald-100",
    badge: "bg-emerald-50 text-emerald-700",
  },
  room: {
    label: "Phòng trọ",
    icon: Building2,
    iconWrap: "bg-amber-50 text-amber-600 border-amber-100",
    badge: "bg-amber-50 text-amber-700",
  },
  system: {
    label: "Hệ thống",
    icon: Bell,
    iconWrap: "bg-zinc-100 text-zinc-600 border-zinc-200/80",
    badge: "bg-zinc-100 text-zinc-700",
  },
};

const READ_TABS = [
  { key: "all", label: "Tất cả" },
  { key: "unread", label: "Chưa đọc" },
];

const formatRelativeTime = (dateString) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "";
  const diffSec = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSec < 60) return "Vừa xong";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} phút trước`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour} giờ trước`;
  const diffDay = Math.floor(diffHour / 24);
  if (diffDay < 7) return `${diffDay} ngày trước`;
  return formatDate(dateString);
};

const getNotificationLink = (item) => {
  if (!item) return null;
  if (item.type === "booking") {
    return { to: "/bookings", label: "Xem lịch hẹn" };
  }
  if (item.type === "room" && item.referenceId) {
    return { to: `/rooms/${item.referenceId}`, label: "Xem phòng" };
  }
  return null;
};

const Notifications = () => {
  const { handleShowToast } = useToast();

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: LIMIT,
    total: 0,
    totalPages: 0,
  });

  const [readFilter, setReadFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [markingId, setMarkingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [markingAll, setMarkingAll] = useState(false);
  const [deletingAll, setDeletingAll] = useState(false);
  const [confirmDeleteAll, setConfirmDeleteAll] = useState(false);

  const fetchUnreadCount = useCallback(async () => {
    try {
      const res = await getUnreadNotificationCountApi();
      if (res?.success) {
        setUnreadCount(res.data?.unreadCount ?? 0);
      }
    } catch (err) {
      console.error(err);
    }
  }, []);

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const res = await getMyNotificationsApi(page, LIMIT);
      if (res?.success) {
        setNotifications(res.data?.notifications || []);
        setPagination(
          res.data?.pagination || {
            page,
            limit: LIMIT,
            total: 0,
            totalPages: 0,
          }
        );
      } else {
        setError(res?.message || "Không thể tải danh sách thông báo.");
      }
    } catch (err) {
      console.error(err);
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Đã có lỗi xảy ra khi tải danh sách thông báo."
      );
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  useEffect(() => {
    fetchUnreadCount();
  }, [fetchUnreadCount]);

  // Real-time new notifications via Socket.IO
  useEffect(() => {
    const handleNewNotification = (notification) => {
      if (!notification?._id) return;
      setUnreadCount((prev) => prev + (notification.isRead ? 0 : 1));
      setPagination((prev) => ({
        ...prev,
        total: prev.total + 1,
        totalPages: Math.max(1, Math.ceil((prev.total + 1) / prev.limit)),
      }));
      if (page === 1) {
        setNotifications((prev) => {
          if (prev.some((n) => n._id === notification._id)) return prev;
          return [notification, ...prev].slice(0, LIMIT);
        });
      }
    };

    socket.on("newNotification", handleNewNotification);
    return () => {
      socket.off("newNotification", handleNewNotification);
    };
  }, [page]);

  const filteredNotifications = useMemo(() => {
    return notifications.filter((item) => {
      if (readFilter === "unread" && item.isRead) return false;
      if (typeFilter !== "all" && item.type !== typeFilter) return false;
      return true;
    });
  }, [notifications, readFilter, typeFilter]);

  const handleMarkAsRead = async (item) => {
    if (!item?._id || item.isRead || markingId) return;
    setMarkingId(item._id);

    try {
      const res = await markNotificationAsReadApi(item._id);
      if (res?.success) {
        setNotifications((prev) =>
          prev.map((n) => (n._id === item._id ? { ...n, isRead: true } : n))
        );
        setUnreadCount((prev) => Math.max(0, prev - 1));
      } else {
        handleShowToast(
          res?.message || "Không thể đánh dấu đã đọc.",
          "error"
        );
      }
    } catch (err) {
      console.error(err);
      handleShowToast(
        err?.response?.data?.message ||
          err?.message ||
          "Không thể đánh dấu đã đọc.",
        "error"
      );
    } finally {
      setMarkingId(null);
    }
  };

  const handleMarkAllAsRead = async () => {
    if (unreadCount === 0 || markingAll) return;
    setMarkingAll(true);

    try {
      const res = await markAllNotificationsAsReadApi();
      if (res?.success) {
        setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
        setUnreadCount(0);
        handleShowToast(
          res.message || "Đã đánh dấu tất cả thông báo là đã đọc.",
          "success"
        );
      } else {
        handleShowToast(
          res?.message || "Không thể đánh dấu tất cả đã đọc.",
          "error"
        );
      }
    } catch (err) {
      console.error(err);
      handleShowToast(
        err?.response?.data?.message ||
          err?.message ||
          "Không thể đánh dấu tất cả đã đọc.",
        "error"
      );
    } finally {
      setMarkingAll(false);
    }
  };

  const handleDeleteOne = async (item) => {
    if (!item?._id || deletingId) return;
    setDeletingId(item._id);

    try {
      const res = await deleteNotificationApi(item._id);
      if (res?.success) {
        const nextList = notifications.filter((n) => n._id !== item._id);
        setNotifications(nextList);
        if (!item.isRead) {
          setUnreadCount((prev) => Math.max(0, prev - 1));
        }
        setPagination((prev) => {
          const nextTotal = Math.max(0, prev.total - 1);
          return {
            ...prev,
            total: nextTotal,
            totalPages: Math.ceil(nextTotal / prev.limit),
          };
        });
        handleShowToast(res.message || "Đã xóa thông báo.", "success");

        if (nextList.length === 0 && page > 1) {
          setPage((p) => p - 1);
        }
      } else {
        handleShowToast(res?.message || "Xóa thông báo thất bại.", "error");
      }
    } catch (err) {
      console.error(err);
      handleShowToast(
        err?.response?.data?.message ||
          err?.message ||
          "Xóa thông báo thất bại.",
        "error"
      );
    } finally {
      setDeletingId(null);
    }
  };

  const handleDeleteAll = async () => {
    if (deletingAll) return;
    setDeletingAll(true);

    try {
      const res = await deleteAllNotificationsApi();
      if (res?.success) {
        setNotifications([]);
        setUnreadCount(0);
        setPage(1);
        setPagination({
          page: 1,
          limit: LIMIT,
          total: 0,
          totalPages: 0,
        });
        setConfirmDeleteAll(false);
        handleShowToast(res.message || "Đã xóa tất cả thông báo.", "success");
      } else {
        handleShowToast(
          res?.message || "Xóa tất cả thông báo thất bại.",
          "error"
        );
      }
    } catch (err) {
      console.error(err);
      handleShowToast(
        err?.response?.data?.message ||
          err?.message ||
          "Xóa tất cả thông báo thất bại.",
        "error"
      );
    } finally {
      setDeletingAll(false);
    }
  };

  const totalPages = pagination.totalPages || 0;
  const hasAnyFilter = readFilter !== "all" || typeFilter !== "all";

  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <h1 className="text-[22px] font-bold tracking-tight text-zinc-950">
            Thông báo
          </h1>
          {unreadCount > 0 && (
            <span className="rounded-full bg-rent-primary px-2.5 py-0.5 text-[11px] font-bold text-white">
              {unreadCount} chưa đọc
            </span>
          )}
        </div>

        <nav className="flex items-center gap-1.5 text-[13px] text-zinc-400">
          <span>Rentify</span>
          <ChevronRight className="size-3.5 text-zinc-300" />
          <span className="font-medium text-zinc-800">Thông báo</span>
        </nav>
      </div>

      {/* Main container */}
      <section className="rounded-2xl border border-zinc-200/80 bg-white p-4 sm:p-6">
        {/* Toolbar */}
        <div className="mb-5 flex flex-col gap-3 border-b border-zinc-100 pb-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            {READ_TABS.map((tab) => {
              const active = readFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setReadFilter(tab.key)}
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

            <span className="mx-1 hidden h-4 w-px bg-zinc-200 sm:inline-block" />

            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              aria-label="Lọc theo loại thông báo"
              className="cursor-pointer rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-700 outline-none transition hover:border-zinc-300 focus:border-rent-primary"
            >
              <option value="all">Mọi loại</option>
              <option value="booking">Đặt lịch</option>
              <option value="message">Tin nhắn</option>
              <option value="room">Phòng trọ</option>
              <option value="system">Hệ thống</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleMarkAllAsRead}
              disabled={unreadCount === 0 || markingAll || loading}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-700 transition hover:border-rent-primary hover:text-rent-primary disabled:cursor-not-allowed disabled:opacity-45"
            >
              {markingAll ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <CheckCheck className="size-3.5" />
              )}
              Đọc tất cả
            </button>

            <button
              type="button"
              onClick={() => setConfirmDeleteAll(true)}
              disabled={pagination.total === 0 || deletingAll || loading}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-red-200 bg-red-50/70 px-3.5 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Trash2 className="size-3.5" />
              Xóa tất cả
            </button>
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="space-y-3">
            {SKELETON_SLOTS.map((slot) => (
              <div
                key={slot}
                className="flex animate-pulse items-start gap-3.5 rounded-2xl border border-zinc-100 p-4"
              >
                <div className="size-10 shrink-0 rounded-xl bg-zinc-200/70" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-1/3 rounded bg-zinc-200/80" />
                  <div className="h-3.5 w-3/4 rounded bg-zinc-100" />
                  <div className="h-3 w-28 rounded bg-zinc-100" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-zinc-200 bg-zinc-50/50 px-6 py-16 text-center">
            <p className="text-sm font-medium text-red-600">{error}</p>
            <button
              type="button"
              onClick={fetchNotifications}
              className="cursor-pointer rounded-full border border-zinc-200 bg-white px-5 py-2 text-xs font-semibold text-zinc-800 transition hover:border-rent-primary hover:text-rent-primary"
            >
              Thử lại
            </button>
          </div>
        ) : filteredNotifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-zinc-200 bg-zinc-50/50 px-6 py-16 text-center">
            <p className="text-base font-bold text-zinc-950">
              {hasAnyFilter
                ? "Không có thông báo phù hợp bộ lọc"
                : "Bạn chưa có thông báo nào"}
            </p>
            <p className="max-w-sm text-sm text-zinc-500">
              {hasAnyFilter
                ? "Hãy thử đổi bộ lọc trạng thái hoặc loại thông báo trên trang này."
                : "Khi có cập nhật mới về lịch xem phòng, tin nhắn hoặc phòng trọ, thông báo sẽ xuất hiện tại đây."}
            </p>
            {hasAnyFilter && (
              <button
                type="button"
                onClick={() => {
                  setReadFilter("all");
                  setTypeFilter("all");
                }}
                className="mt-1 cursor-pointer rounded-full border border-zinc-200 bg-white px-5 py-2 text-xs font-semibold text-zinc-800 transition hover:bg-zinc-50"
              >
                Xóa bộ lọc
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-2.5">
            {filteredNotifications.map((item) => {
              const meta = TYPE_META[item.type] || TYPE_META.system;
              const Icon = meta.icon;
              const actionLink = getNotificationLink(item);
              const isMarking = markingId === item._id;
              const isDeleting = deletingId === item._id;

              return (
                <article
                  key={item._id}
                  className={`group flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-start ${
                    item.isRead
                      ? "border-zinc-200/75 bg-white"
                      : "border-blue-200/90 bg-rent-primary-light/35"
                  }`}
                >
                  {/* Icon */}
                  <div
                    className={`relative flex size-10 shrink-0 items-center justify-center rounded-xl border ${meta.iconWrap}`}
                  >
                    <Icon className="size-4.5" />
                    {!item.isRead && (
                      <span
                        title="Chưa đọc"
                        className="absolute -right-1 -top-1 size-2.5 rounded-full border-2 border-white bg-rent-primary"
                      />
                    )}
                  </div>

                  {/* Content */}
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3
                        className={`text-sm leading-snug ${
                          item.isRead
                            ? "font-semibold text-zinc-800"
                            : "font-bold text-zinc-950"
                        }`}
                      >
                        {item.title}
                      </h3>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${meta.badge}`}
                      >
                        {meta.label}
                      </span>
                    </div>

                    <p className="text-[13px] leading-relaxed text-zinc-600">
                      {item.content}
                    </p>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-0.5">
                      <span
                        title={item.createdAt ? formatDate(item.createdAt) : ""}
                        className="text-xs text-zinc-400"
                      >
                        {formatRelativeTime(item.createdAt)}
                      </span>

                      {actionLink && (
                        <Link
                          to={actionLink.to}
                          onClick={() => {
                            if (!item.isRead) handleMarkAsRead(item);
                          }}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-rent-primary transition hover:underline"
                        >
                          {actionLink.label}
                          <ArrowRight className="size-3" />
                        </Link>
                      )}
                    </div>
                  </div>

                  {/* Row Actions */}
                  <div className="flex shrink-0 items-center gap-1.5 border-t border-zinc-100 pt-2.5 sm:border-t-0 sm:pt-0">
                    {!item.isRead && (
                      <button
                        type="button"
                        onClick={() => handleMarkAsRead(item)}
                        disabled={isMarking}
                        title="Đánh dấu đã đọc"
                        aria-label="Đánh dấu đã đọc"
                        className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-zinc-700 transition hover:border-rent-primary hover:text-rent-primary disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {isMarking ? (
                          <Loader2 className="size-3.5 animate-spin" />
                        ) : (
                          <Check className="size-3.5" />
                        )}
                        <span className="sm:hidden">Đã đọc</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleDeleteOne(item)}
                      disabled={isDeleting}
                      title="Xóa thông báo"
                      aria-label="Xóa thông báo"
                      className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-zinc-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isDeleting ? (
                        <Loader2 className="size-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="size-3.5" />
                      )}
                      <span className="sm:hidden">Xóa</span>
                    </button>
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

      {/* Delete All Confirm Modal */}
      {confirmDeleteAll && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/40 p-4 backdrop-blur-[1px]"
          onClick={() => !deletingAll && setConfirmDeleteAll(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex size-11 items-center justify-center rounded-full bg-red-50 text-red-600">
              <Trash2 className="size-5" />
            </div>
            <h3 className="text-base font-bold text-zinc-950">
              Xóa tất cả thông báo?
            </h3>
            <p className="mt-1.5 text-sm text-zinc-500">
              Toàn bộ{" "}
              <span className="font-semibold text-zinc-800">
                {pagination.total}
              </span>{" "}
              thông báo sẽ bị xóa vĩnh viễn và không thể khôi phục.
            </p>

            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                disabled={deletingAll}
                onClick={() => setConfirmDeleteAll(false)}
                className="cursor-pointer rounded-xl border border-zinc-200 bg-white px-4 py-2 text-xs font-semibold text-zinc-700 transition hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Hủy
              </button>
              <button
                type="button"
                disabled={deletingAll}
                onClick={handleDeleteAll}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deletingAll && <Loader2 className="size-3.5 animate-spin" />}
                Xóa tất cả
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Notifications;