import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ChevronRight,
  Heart,
  ImageOff,
  Loader2,
  MapPin,
  Trash2,
} from "lucide-react";
import { getMyFavoritesApi, removeFavoriteApi } from "../../apis/favoriteApi";
import { useToast } from "../../hooks/useToast";
import { formatRoomPrice, ROOM_STATUS_MAP } from "../../utils/room";

const SKELETON_SLOTS = [1, 2, 3, 4, 5, 6, 7, 8];

const Favorites = () => {
  const { handleShowToast } = useToast();

  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [removingId, setRemovingId] = useState(null);

  const fetchFavorites = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const res = await getMyFavoritesApi();
      if (res?.success) {
        const validItems = (res.data || []).filter((item) => item?.roomId?._id);
        setFavorites(validItems);
      } else {
        setError(res?.message || "Không thể tải danh sách phòng yêu thích.");
      }
    } catch (err) {
      console.error(err);
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Đã có lỗi xảy ra khi tải danh sách yêu thích."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFavorites();
  }, [fetchFavorites]);

  const handleRemoveFavorite = async (roomId) => {
    if (!roomId || removingId) return;
    setRemovingId(roomId);

    try {
      const res = await removeFavoriteApi(roomId);
      if (res?.success) {
        setFavorites((prev) =>
          prev.filter((item) => item.roomId?._id !== roomId)
        );
        handleShowToast(
          res.message || "Đã xóa phòng khỏi danh sách yêu thích.",
          "success"
        );
      } else {
        handleShowToast(
          res?.message || "Không thể xóa phòng khỏi danh sách yêu thích.",
          "error"
        );
      }
    } catch (err) {
      console.error(err);
      handleShowToast(
        err?.response?.data?.message || err?.message || "Xóa thất bại.",
        "error"
      );
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-[22px] font-bold tracking-tight text-zinc-950">
          Phòng yêu thích
        </h1>

        <nav className="flex items-center gap-1.5 text-[13px] text-zinc-400">
          <span>Rentify</span>
          <ChevronRight className="size-3.5 text-zinc-300" />
          <span className="font-medium text-zinc-800">Yêu thích</span>
        </nav>
      </div>

      {/* Main container */}
      <section className="rounded-2xl border border-zinc-200/80 bg-white p-4 sm:p-6">
        {/* Content */}
        {loading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {SKELETON_SLOTS.map((slot) => (
              <div
                key={slot}
                className="flex animate-pulse flex-col gap-3 rounded-2xl border border-zinc-100 bg-white p-3"
              >
                <div className="aspect-[16/10] w-full rounded-xl bg-zinc-200/70" />
                <div className="flex items-center justify-between gap-2">
                  <div className="h-5 w-24 rounded-full bg-zinc-200/80" />
                  <div className="h-5 w-14 rounded-full bg-zinc-100" />
                </div>
                <div className="h-4 w-11/12 rounded bg-zinc-200/80" />
                <div className="h-3.5 w-3/4 rounded bg-zinc-100" />
                <div className="mt-2 h-8 w-full rounded-xl bg-zinc-100" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-zinc-200 bg-zinc-50/50 px-6 py-16 text-center">
            <p className="text-sm font-medium text-red-600">{error}</p>
            <button
              type="button"
              onClick={() => fetchFavorites()}
              className="cursor-pointer rounded-full border border-zinc-200 bg-white px-5 py-2 text-xs font-semibold text-zinc-800 transition hover:border-rent-primary hover:text-rent-primary"
            >
              Thử lại
            </button>
          </div>
        ) : favorites.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-zinc-200 bg-zinc-50/50 px-6 py-16 text-center">
            <p className="text-base font-bold text-zinc-950">
              Chưa có phòng yêu thích nào
            </p>
            <p className="max-w-sm text-sm text-zinc-500">
              Nhấn biểu tượng trái tim ở trang danh sách hoặc chi tiết phòng để
              lưu lại những phòng trọ bạn quan tâm.
            </p>
            <Link
              to="/rooms"
              className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-zinc-950 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-zinc-800"
            >
              Khám phá phòng trọ
              <ArrowRight className="size-3.5" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {favorites.map((item) => {
              const room = item.roomId;
              const coverImage = room.images?.[0];
              const statusInfo =
                ROOM_STATUS_MAP[room.status] || ROOM_STATUS_MAP.available;
              const utilities = Array.isArray(room.utilities)
                ? room.utilities.slice(0, 2)
                : [];
              const isRemoving = removingId === room._id;

              return (
                <article
                  key={item._id}
                  className="group flex flex-col gap-3 rounded-2xl border border-zinc-200/80 bg-white p-3 transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-[0_14px_36px_rgba(0,0,0,0.06)]"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-zinc-100">
                    <Link
                      to={`/rooms/${room._id}`}
                      className="block h-full w-full"
                    >
                      {coverImage ? (
                        <img
                          src={coverImage}
                          alt={room.title}
                          loading="lazy"
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 text-zinc-400">
                          <ImageOff className="size-7 text-zinc-300" />
                          <span className="text-xs">Chưa có hình ảnh</span>
                        </div>
                      )}
                    </Link>

                    <span
                      className={`absolute left-2.5 top-2.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold shadow-2xs backdrop-blur-xs ${statusInfo.className}`}
                    >
                      {statusInfo.label}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleRemoveFavorite(room._id)}
                      disabled={isRemoving}
                      title="Bỏ yêu thích"
                      aria-label="Bỏ yêu thích"
                      className="absolute right-2.5 top-2.5 flex size-8 cursor-pointer items-center justify-center rounded-full bg-white/90 text-rose-500 shadow-sm backdrop-blur-xs transition hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isRemoving ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : (
                        <Heart className="size-4 fill-current" />
                      )}
                    </button>
                  </div>

                  <div className="flex flex-1 flex-col gap-2 px-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-base font-extrabold text-rent-primary">
                        {formatRoomPrice(room.price)}
                      </span>
                      <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-semibold text-zinc-600">
                        {room.area} m²
                      </span>
                    </div>

                    <Link
                      to={`/rooms/${room._id}`}
                      className="line-clamp-2 text-sm font-bold leading-snug text-zinc-950 transition group-hover:text-rent-primary"
                    >
                      {room.title}
                    </Link>

                    <div className="flex items-start gap-1.5 text-xs text-zinc-500">
                      <MapPin className="mt-0.5 size-3.5 shrink-0 text-zinc-400" />
                      <span className="line-clamp-1">{room.address}</span>
                    </div>

                    {utilities.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-0.5">
                        {utilities.map((utility) => (
                          <span
                            key={utility}
                            className="rounded-full bg-rent-primary-light/70 px-2.5 py-0.5 text-[11px] font-medium text-rent-primary"
                          >
                            {utility}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="mt-auto flex items-center justify-between gap-2 border-t border-zinc-100 pt-2.5">
                      <button
                        type="button"
                        onClick={() => handleRemoveFavorite(room._id)}
                        disabled={isRemoving}
                        className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-zinc-500 transition hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        <Trash2 className="size-3.5" />
                        Bỏ lưu
                      </button>

                      <Link
                        to={`/rooms/${room._id}`}
                        className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-zinc-950 transition hover:text-rent-primary"
                      >
                        Chi tiết
                        <ArrowRight className="size-3.5" />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};

export default Favorites;
