import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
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

const TYPE_META = {
  booking: {
    label: "Lịch hẹn",
    badgeClass: "border-blue-200 bg-blue-50 text-blue-700",
    targetPath: "/bookings",
  },
  message: {
    label: "Tin nhắn",
    badgeClass: "border-emerald-200 bg-emerald-50 text-emerald-700",
    targetPath: null,
  },
  room: {
    label: "Phòng trọ",
    badgeClass: "border-amber-200 bg-amber-50 text-amber-700",
    targetPath: "/rooms",
  },
  system: {
    label: "Hệ thống",
    badgeClass: "border-gray-200 bg-gray-100 text-gray-700",
    targetPath: null,
  },
};

const Notifications = () => {
  const { handleShowToast } = useToast();
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });
  const [page, setPage] = useState(1);
  const [filterMode, setFilterMode] = useState("all"); // "all" | "unread"
  const [loading, setLoading] = useState(true);
  const [busyAction, setBusyAction] = useState(false);
  const [confirmDeleteAll, setConfirmDeleteAll] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([
      getMyNotificationsApi(page, 10),
      getUnreadNotificationCountApi(),
    ])
      .then(([listRes, countRes]) => {
        if (!active) return;
        if (listRes?.success) {
          setNotifications(listRes.data?.notifications || []);
          setPagination(
            listRes.data?.pagination || {
              page: 1,
              limit: 10,
              total: 0,
              totalPages: 1,
            }
          );
        } else {
          handleShowToast(listRes?.message || "Không thể tải thông báo", "error");
        }

        if (countRes?.success) {
          setUnreadCount(countRes.data?.unreadCount ?? 0);
        }
      })
      .catch((error) => {
        if (!active) return;
        handleShowToast(error?.message || "Không thể tải thông báo", "error");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [page, handleShowToast]);

  useEffect(() => {
    const handleNewNotification = (notification) => {
      if (!notification?._id) return;

      setNotifications((prev) => {
        if (prev.some((item) => item._id === notification._id)) return prev;
        if (page !== 1) return prev;
        return [notification, ...prev].slice(0, 10);
      });

      setUnreadCount((prev) => prev + 1);
      setPagination((prev) => ({
        ...prev,
        total: (prev.total || 0) + 1,
      }));
    };

    socket.on("newNotification", handleNewNotification);
    return () => {
      socket.off("newNotification", handleNewNotification);
    };
  }, [page]);

  const displayedNotifications = useMemo(() => {
    if (filterMode === "unread") {
      return notifications.filter((item) => !item.isRead);
    }
    return notifications;
  }, [notifications, filterMode]);

  const handleMarkAsRead = async (notification, shouldNavigate = false) => {
    if (!notification) return;

    if (!notification.isRead) {
      try {
        const res = await markNotificationAsReadApi(notification._id);
        if (res?.success) {
          setNotifications((prev) =>
            prev.map((item) =>
              item._id === notification._id ? { ...item, isRead: true } : item
            )
          );
          setUnreadCount((prev) => Math.max(0, prev - 1));
        }
      } catch (error) {
        handleShowToast(error?.message || "Không thể đánh dấu đã đọc", "error");
      }
    }

    if (shouldNavigate) {
      if (notification.type === "message") {
        window.dispatchEvent(new CustomEvent("openFloatingChat"));
      } else {
        const target = TYPE_META[notification.type]?.targetPath;
        if (target) {
          navigate(target);
        }
      }
    }
  };

  const handleMarkAllAsRead = async () => {
    if (unreadCount === 0) return;
    setBusyAction(true);
    try {
      const res = await markAllNotificationsAsReadApi();
      if (res?.success) {
        setNotifications((prev) => prev.map((item) => ({ ...item, isRead: true })));
        setUnreadCount(0);
        handleShowToast(res.message || "Đã đánh dấu tất cả là đã đọc", "success");
      } else {
        handleShowToast(res?.message || "Thao tác thất bại", "error");
      }
    } catch (error) {
      handleShowToast(error?.message || "Thao tác thất bại", "error");
    } finally {
      setBusyAction(false);
    }
  };

  const handleDeleteOne = async (notificationId) => {
    const target = notifications.find((item) => item._id === notificationId);
    try {
      const res = await deleteNotificationApi(notificationId);
      if (res?.success) {
        setNotifications((prev) => prev.filter((item) => item._id !== notificationId));
        setPagination((prev) => ({
          ...prev,
          total: Math.max(0, prev.total - 1),
        }));
        if (target && !target.isRead) {
          setUnreadCount((prev) => Math.max(0, prev - 1));
        }
        handleShowToast(res.message || "Đã xóa thông báo", "success");
      } else {
        handleShowToast(res?.message || "Xóa thông báo thất bại", "error");
      }
    } catch (error) {
      handleShowToast(error?.message || "Xóa thông báo thất bại", "error");
    }
  };

  const handleDeleteAll = async () => {
    setBusyAction(true);
    try {
      const res = await deleteAllNotificationsApi();
      if (res?.success) {
        setNotifications([]);
        setUnreadCount(0);
        setPagination({ page: 1, limit: 10, total: 0, totalPages: 1 });
        setPage(1);
        setConfirmDeleteAll(false);
        handleShowToast(res.message || "Đã xóa tất cả thông báo", "success");
      } else {
        handleShowToast(res?.message || "Xóa tất cả thông báo thất bại", "error");
      }
    } catch (error) {
      handleShowToast(error?.message || "Xóa tất cả thông báo thất bại", "error");
    } finally {
      setBusyAction(false);
    }
  };

  return (
    <main className="min-w-0 flex-1 bg-rent-background py-6">
      <div className="mx-auto w-full max-w-7xl space-y-4 px-4 md:px-6">
      <div className="rounded border border-gray-200 bg-white p-4 shadow-xs sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-semibold text-gray-900">Thông báo</h1>
              {unreadCount > 0 && (
                <span className="rounded-full bg-[#1877f2] px-2 py-0.5 text-[11px] font-semibold text-white">
                  {unreadCount} mới
                </span>
              )}
            </div>
            <p className="mt-0.5 text-xs text-gray-500">
              Cập nhật lịch hẹn, tin nhắn và thông tin từ hệ thống ({pagination.total})
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={busyAction || unreadCount === 0}
              onClick={handleMarkAllAsRead}
              className="cursor-pointer rounded border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Đọc tất cả
            </button>
            <button
              type="button"
              disabled={busyAction || pagination.total === 0}
              onClick={() => setConfirmDeleteAll(true)}
              className="cursor-pointer rounded border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Xóa tất cả
            </button>
          </div>
        </div>

        <div className="mt-3 flex gap-1.5">
          <button
            type="button"
            onClick={() => setFilterMode("all")}
            className={`cursor-pointer rounded-full px-3 py-1.5 text-xs font-medium transition ${
              filterMode === "all"
                ? "bg-rent-primary text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            Tất cả
          </button>
          <button
            type="button"
            onClick={() => setFilterMode("unread")}
            className={`cursor-pointer rounded-full px-3 py-1.5 text-xs font-medium transition ${
              filterMode === "unread"
                ? "bg-rent-primary text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            Chưa đọc ({unreadCount})
          </button>
        </div>
      </div>

      {loading ? (
        <div className="space-y-2.5">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="animate-pulse rounded border border-gray-200 bg-white p-4 shadow-xs"
            >
              <div className="h-4 w-1/3 rounded bg-gray-200" />
              <div className="mt-2 h-3 w-3/4 rounded bg-gray-100" />
            </div>
          ))}
        </div>
      ) : displayedNotifications.length === 0 ? (
        <div className="rounded border border-gray-200 bg-white px-6 py-12 text-center shadow-xs">
          <div className="mx-auto mb-3 flex size-12 items-center justify-center rounded-full bg-gray-100 text-gray-400">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-6">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15 17h5l-1.4-1.4A2 2 0 0 1 18 14.2V11a6 6 0 1 0-12 0v3.2a2 2 0 0 1-.6 1.4L4 17h5m6 0a3 3 0 1 1-6 0h6Z"
              />
            </svg>
          </div>
          <p className="text-sm font-medium text-gray-700">
            {filterMode === "unread"
              ? "Bạn không có thông báo chưa đọc nào"
              : "Chưa có thông báo nào"}
          </p>
          <p className="mt-1 text-xs text-gray-400">
            Mọi thông báo mới về lịch hẹn hoặc tin nhắn sẽ xuất hiện tại đây.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-gray-100 overflow-hidden rounded border border-gray-200 bg-white shadow-xs">
          {displayedNotifications.map((item) => {
            const typeMeta = TYPE_META[item.type] || TYPE_META.system;

            return (
              <div
                key={item._id}
                className={`flex items-start justify-between gap-3 p-4 transition ${
                  item.isRead ? "bg-white hover:bg-gray-50" : "bg-blue-50/40 hover:bg-blue-50/70"
                }`}
              >
                <div
                  onClick={() => handleMarkAsRead(item, true)}
                  className="min-w-0 flex-1 cursor-pointer"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    {!item.isRead && (
                      <span className="inline-block size-2 shrink-0 rounded-full bg-[#1877f2]" />
                    )}
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${typeMeta.badgeClass}`}
                    >
                      {typeMeta.label}
                    </span>
                    <h2
                      className={`truncate text-sm ${
                        item.isRead ? "font-medium text-gray-800" : "font-semibold text-gray-900"
                      }`}
                    >
                      {item.title}
                    </h2>
                  </div>

                  <p className="mt-1.5 text-xs leading-relaxed text-gray-600">
                    {item.content}
                  </p>

                  {item.createdAt && (
                    <p className="mt-1.5 text-[11px] text-gray-400">
                      {formatDate(item.createdAt)}
                    </p>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  {!item.isRead && (
                    <button
                      type="button"
                      onClick={() => handleMarkAsRead(item, false)}
                      title="Đánh dấu đã đọc"
                      className="cursor-pointer rounded p-1.5 text-xs text-rent-primary transition hover:bg-blue-100"
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-4">
                        <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                      </svg>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDeleteOne(item._id)}
                    title="Xóa thông báo"
                    className="cursor-pointer rounded p-1.5 text-gray-400 transition hover:bg-gray-100 hover:text-red-600"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 6h18M8 6V4h8v2m-9 0 1 14h8l1-14" />
                    </svg>
                  </button>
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

      {confirmDeleteAll && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
          onClick={() => !busyAction && setConfirmDeleteAll(false)}
        >
          <div
            className="w-full max-w-sm rounded-lg bg-white p-5 shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-semibold text-gray-900">Xóa tất cả thông báo</h3>
            <p className="mt-2 text-xs leading-relaxed text-gray-600">
              Bạn có chắc chắn muốn xóa toàn bộ thông báo? Hành động này không thể hoàn tác.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                disabled={busyAction}
                onClick={() => setConfirmDeleteAll(false)}
                className="cursor-pointer rounded border border-gray-300 px-3.5 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                Hủy
              </button>
              <button
                type="button"
                disabled={busyAction}
                onClick={handleDeleteAll}
                className="cursor-pointer rounded bg-red-600 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-red-700 disabled:opacity-50"
              >
                {busyAction ? "Đang xóa..." : "Xóa tất cả"}
              </button>
            </div>
          </div>
        </div>
      )}
      </div>
    </main>
  );
};

export default Notifications;
