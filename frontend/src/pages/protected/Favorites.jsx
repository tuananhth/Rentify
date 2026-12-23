import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { createBookingApi } from "../../apis/bookingApi";
import { startChatApi } from "../../apis/chatApi";
import { getMyFavoritesApi, removeFavoriteApi } from "../../apis/favoriteApi";
import { useInfo } from "../../hooks/useInfo";
import { useToast } from "../../hooks/useToast";

const ROOM_STATUS_LABEL = {
  available: { label: "Còn trống", className: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  reserved: { label: "Đã đặt cọc", className: "bg-amber-50 text-amber-700 border-amber-200" },
  rented: { label: "Đã cho thuê", className: "bg-gray-100 text-gray-600 border-gray-200" },
  hidden: { label: "Đang ẩn", className: "bg-red-50 text-red-600 border-red-200" },
};

const Favorites = () => {
  const { info } = useInfo();
  const { handleShowToast } = useToast();

  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [removingRoomId, setRemovingRoomId] = useState(null);
  const [startingChatRoomId, setStartingChatRoomId] = useState(null);

  const [bookingRoom, setBookingRoom] = useState(null);
  const [bookingDate, setBookingDate] = useState("");
  const [bookingTime, setBookingTime] = useState("09:00");
  const [bookingNote, setBookingNote] = useState("");
  const [submittingBooking, setSubmittingBooking] = useState(false);

  useEffect(() => {
    let active = true;
    getMyFavoritesApi()
      .then((res) => {
        if (!active) return;
        if (res?.success) {
          setFavorites(Array.isArray(res.data) ? res.data : []);
        } else {
          handleShowToast(res?.message || "Không thể tải danh sách yêu thích", "error");
        }
      })
      .catch((error) => {
        if (!active) return;
        handleShowToast(error?.message || "Không thể tải danh sách yêu thích", "error");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [handleShowToast]);

  const handleRemoveFavorite = async (roomId) => {
    if (!roomId) return;
    setRemovingRoomId(roomId);
    try {
      const res = await removeFavoriteApi(roomId);
      if (res?.success) {
        setFavorites((prev) =>
          prev.filter((item) => (item.roomId?._id || item.roomId) !== roomId)
        );
        handleShowToast(res.message || "Đã xóa khỏi danh sách yêu thích", "success");
      } else {
        handleShowToast(res?.message || "Không thể xóa khỏi yêu thích", "error");
      }
    } catch (error) {
      handleShowToast(error?.message || "Không thể xóa khỏi yêu thích", "error");
    } finally {
      setRemovingRoomId(null);
    }
  };

  const handleStartChat = async (room) => {
    const ownerId = room?.ownerId?._id || room?.ownerId;
    if (!ownerId) {
      handleShowToast("Không tìm thấy thông tin chủ trọ", "error");
      return;
    }
    if (ownerId === info?._id) {
      handleShowToast("Đây là phòng của chính bạn", "error");
      return;
    }

    setStartingChatRoomId(room._id);
    try {
      const res = await startChatApi(ownerId, room._id);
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
      setStartingChatRoomId(null);
    }
  };

  const handleOpenBookingModal = (room) => {
    setBookingRoom(room);
    setBookingDate("");
    setBookingTime("09:00");
    setBookingNote("");
  };

  const handleCreateBooking = async (e) => {
    e.preventDefault();
    if (!bookingRoom) return;

    if (!bookingDate) {
      handleShowToast("Vui lòng chọn ngày xem phòng", "error");
      return;
    }
    if (!bookingTime) {
      handleShowToast("Vui lòng chọn giờ xem phòng", "error");
      return;
    }

    setSubmittingBooking(true);
    try {
      const res = await createBookingApi(
        bookingRoom._id,
        bookingDate,
        bookingTime,
        bookingNote.trim()
      );
      if (res?.success) {
        handleShowToast(res.message || "Đặt lịch xem phòng thành công", "success");
        setBookingRoom(null);
      } else {
        handleShowToast(res?.message || "Đặt lịch xem phòng thất bại", "error");
      }
    } catch (error) {
      handleShowToast(error?.message || "Đặt lịch xem phòng thất bại", "error");
    } finally {
      setSubmittingBooking(false);
    }
  };

  const todayStr = new Date().toISOString().split("T")[0];

  return (
    <main className="min-w-0 flex-1 bg-rent-background py-6">
      <div className="mx-auto w-full max-w-7xl space-y-4 px-4 md:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded border border-gray-200 bg-white p-4 shadow-xs sm:p-5">
        <div>
          <h1 className="text-lg font-semibold text-gray-900">Phòng yêu thích</h1>
          <p className="mt-0.5 text-xs text-gray-500">
            Danh sách các phòng trọ bạn đã lưu ({favorites.length})
          </p>
        </div>
        <Link
          to="/rooms"
          className="rounded-md bg-rent-primary px-3.5 py-2 text-xs font-medium text-white transition hover:opacity-90"
        >
          Khám phá thêm
        </Link>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="animate-pulse overflow-hidden rounded border border-gray-200 bg-white shadow-xs"
            >
              <div className="h-44 bg-gray-200" />
              <div className="space-y-2.5 p-4">
                <div className="h-4 w-3/4 rounded bg-gray-200" />
                <div className="h-3 w-1/2 rounded bg-gray-100" />
                <div className="h-3 w-full rounded bg-gray-100" />
              </div>
            </div>
          ))}
        </div>
      ) : favorites.length === 0 ? (
        <div className="rounded border border-gray-200 bg-white px-6 py-12 text-center shadow-xs">
          <div className="mx-auto mb-3 flex size-12 items-center justify-center rounded-full bg-gray-100 text-gray-400">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-6">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 20.5s-7.5-4.35-9.5-8.9C1.1 8.4 3.2 5 6.8 5c2 0 3.7 1.1 5.2 2.9C13.5 6.1 15.2 5 17.2 5c3.6 0 5.7 3.4 4.3 6.6-2 4.55-9.5 8.9-9.5 8.9Z"
              />
            </svg>
          </div>
          <p className="text-sm font-medium text-gray-700">Chưa có phòng yêu thích nào</p>
          <p className="mt-1 text-xs text-gray-400">
            Nhấn biểu tượng trái tim ở danh sách phòng để lưu lại những phòng bạn quan tâm.
          </p>
          <Link
            to="/rooms"
            className="mt-4 inline-block rounded-md bg-rent-primary px-4 py-2 text-xs font-medium text-white transition hover:opacity-90"
          >
            Xem danh sách phòng
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {favorites.map((fav) => {
            const room = fav.roomId;
            if (!room || typeof room !== "object") {
              return (
                <div
                  key={fav._id}
                  className="flex items-center justify-between rounded border border-gray-200 bg-white p-4 text-xs text-gray-500 shadow-xs"
                >
                  <span>Phòng này không còn tồn tại trên hệ thống.</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveFavorite(fav.roomId)}
                    className="cursor-pointer text-red-600 hover:underline"
                  >
                    Xóa
                  </button>
                </div>
              );
            }

            const statusMeta = ROOM_STATUS_LABEL[room.status] || {
              label: room.status,
              className: "bg-gray-100 text-gray-600 border-gray-200",
            };
            const isOwner = (room.ownerId?._id || room.ownerId) === info?._id;

            return (
              <div
                key={fav._id}
                className="flex flex-col overflow-hidden rounded border border-gray-200 bg-white shadow-xs transition hover:border-gray-300"
              >
                <div className="relative h-44 bg-gray-100">
                  {room.images?.[0] ? (
                    <img
                      src={room.images[0]}
                      alt={room.title}
                      className="size-full object-cover"
                    />
                  ) : (
                    <div className="flex size-full items-center justify-center text-xs text-gray-400">
                      Không có hình ảnh
                    </div>
                  )}

                  <span
                    className={`absolute left-3 top-3 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${statusMeta.className}`}
                  >
                    {statusMeta.label}
                  </span>

                  <button
                    type="button"
                    disabled={removingRoomId === room._id}
                    onClick={() => handleRemoveFavorite(room._id)}
                    title="Bỏ yêu thích"
                    className="absolute right-3 top-3 flex size-8 cursor-pointer items-center justify-center rounded-full bg-white/90 text-red-500 shadow-xs transition hover:bg-white disabled:opacity-50"
                  >
                    <svg viewBox="0 0 24 24" fill="currentColor" className="size-4">
                      <path d="M12 20.5s-7.5-4.35-9.5-8.9C1.1 8.4 3.2 5 6.8 5c2 0 3.7 1.1 5.2 2.9C13.5 6.1 15.2 5 17.2 5c3.6 0 5.7 3.4 4.3 6.6-2 4.55-9.5 8.9-9.5 8.9Z" />
                    </svg>
                  </button>
                </div>

                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-sm font-bold text-rent-primary">
                        {typeof room.price === "number"
                          ? `${room.price.toLocaleString("vi-VN")} đ/tháng`
                          : "Liên hệ"}
                      </span>
                      {room.area && (
                        <span className="text-xs font-medium text-gray-500">
                          {room.area} m²
                        </span>
                      )}
                    </div>

                    <h2 className="mt-1.5 line-clamp-2 text-sm font-semibold text-gray-900">
                      {room.title}
                    </h2>

                    <p className="mt-1 line-clamp-1 text-xs text-gray-500">
                      {room.address}
                    </p>

                    {room.utilities?.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-1">
                        {room.utilities.slice(0, 3).map((util, idx) => (
                          <span
                            key={idx}
                            className="rounded bg-gray-100 px-2 py-0.5 text-[11px] text-gray-600"
                          >
                            {util}
                          </span>
                        ))}
                        {room.utilities.length > 3 && (
                          <span className="rounded bg-gray-100 px-2 py-0.5 text-[11px] text-gray-500">
                            +{room.utilities.length - 3}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-gray-100 pt-3">
                    {!isOwner && room.status === "available" && (
                      <button
                        type="button"
                        onClick={() => handleOpenBookingModal(room)}
                        className="cursor-pointer rounded bg-rent-primary px-3 py-1.5 text-xs font-medium text-white transition hover:opacity-90"
                      >
                        Đặt lịch xem
                      </button>
                    )}

                    {!isOwner && (
                      <button
                        type="button"
                        disabled={startingChatRoomId === room._id}
                        onClick={() => handleStartChat(room)}
                        className="cursor-pointer rounded border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-medium text-rent-primary transition hover:bg-blue-100 disabled:opacity-50"
                      >
                        {startingChatRoomId === room._id ? "Đang mở..." : "Nhắn tin"}
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={removingRoomId === room._id}
                      onClick={() => handleRemoveFavorite(room._id)}
                      className="cursor-pointer rounded border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
                    >
                      Bỏ thích
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal đặt lịch xem phòng */}
      {bookingRoom && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
          onClick={() => !submittingBooking && setBookingRoom(null)}
        >
          <div
            className="w-full max-w-md rounded-lg bg-white p-5 shadow-lg sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="text-base font-semibold text-gray-900">Đặt lịch xem phòng</h3>
              <button
                type="button"
                disabled={submittingBooking}
                onClick={() => setBookingRoom(null)}
                className="flex size-8 cursor-pointer items-center justify-center rounded-full text-gray-500 hover:bg-gray-100"
              >
                ×
              </button>
            </div>

            <p className="mb-4 text-xs font-medium text-gray-700">{bookingRoom.title}</p>

            <form onSubmit={handleCreateBooking} className="space-y-3.5">
              <div>
                <label htmlFor="bookingDate" className="mb-1 block text-xs font-medium text-gray-700">
                  Ngày xem phòng
                </label>
                <input
                  id="bookingDate"
                  type="date"
                  min={todayStr}
                  value={bookingDate}
                  onChange={(e) => setBookingDate(e.target.value)}
                  required
                  className="w-full rounded border border-gray-300 px-3 py-2 text-xs outline-none focus:border-rent-primary"
                />
              </div>

              <div>
                <label htmlFor="bookingTime" className="mb-1 block text-xs font-medium text-gray-700">
                  Giờ xem phòng
                </label>
                <input
                  id="bookingTime"
                  type="time"
                  value={bookingTime}
                  onChange={(e) => setBookingTime(e.target.value)}
                  required
                  className="w-full rounded border border-gray-300 px-3 py-2 text-xs outline-none focus:border-rent-primary"
                />
              </div>

              <div>
                <label htmlFor="bookingNote" className="mb-1 block text-xs font-medium text-gray-700">
                  Ghi chú cho chủ trọ (tùy chọn)
                </label>
                <textarea
                  id="bookingNote"
                  rows={3}
                  maxLength={500}
                  value={bookingNote}
                  onChange={(e) => setBookingNote(e.target.value)}
                  placeholder="Ví dụ: Mình muốn xem phòng vào buổi sáng..."
                  className="w-full rounded border border-gray-300 px-3 py-2 text-xs outline-none focus:border-rent-primary"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  disabled={submittingBooking}
                  onClick={() => setBookingRoom(null)}
                  className="cursor-pointer rounded border border-gray-300 px-4 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={submittingBooking}
                  className="cursor-pointer rounded bg-rent-primary px-4 py-2 text-xs font-medium text-white hover:opacity-90 disabled:opacity-60"
                >
                  {submittingBooking ? "Đang gửi..." : "Xác nhận đặt lịch"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      </div>
    </main>
  );
};

export default Favorites;
