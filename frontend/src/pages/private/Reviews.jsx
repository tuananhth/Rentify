import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  adminDeleteReviewApi,
  adminGetReviewDetailApi,
  adminGetReviewsApi,
} from "../../apis/admin/reviewApi";
import { useToast } from "../../hooks/useToast";
import { formatDate } from "../../utils/formatDate";

const RATING_OPTIONS = [
  { value: "", label: "Tất cả số sao" },
  { value: "5", label: "5 sao" },
  { value: "4", label: "4 sao" },
  { value: "3", label: "3 sao" },
  { value: "2", label: "2 sao" },
  { value: "1", label: "1 sao" },
];

const AdminReviews = () => {
  const { handleShowToast } = useToast();

  const [reviews, setReviews] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
  });
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [ratingFilter, setRatingFilter] = useState("");
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);
  const [loading, setLoading] = useState(true);

  const [selectedReview, setSelectedReview] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === debouncedSearch) return;

    const timer = setTimeout(() => {
      setLoading(true);
      setPage(1);
      setDebouncedSearch(trimmed);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchInput, debouncedSearch]);

  useEffect(() => {
    let active = true;

    adminGetReviewsApi({
      search: debouncedSearch || undefined,
      rating: ratingFilter || undefined,
      page,
      limit: 10,
    })
      .then((res) => {
        if (!active) return;
        if (res?.success && res.data) {
          setReviews(Array.isArray(res.data.reviews) ? res.data.reviews : []);
          if (res.data.pagination) {
            setPagination(res.data.pagination);
          }
        } else {
          handleShowToast(
            res?.message || "Không thể tải danh sách đánh giá",
            "error"
          );
        }
      })
      .catch((err) => {
        if (!active) return;
        handleShowToast(
          err?.message || "Không thể tải danh sách đánh giá",
          "error"
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [debouncedSearch, ratingFilter, page, reloadKey, handleShowToast]);

  const handleRatingChange = (value) => {
    setLoading(true);
    setPage(1);
    setRatingFilter(value);
  };

  const handleResetFilters = () => {
    setLoading(true);
    setSearchInput("");
    setDebouncedSearch("");
    setRatingFilter("");
    setPage(1);
    setReloadKey((k) => k + 1);
  };

  const handleViewDetail = async (reviewId) => {
    setLoadingDetail(true);
    try {
      const res = await adminGetReviewDetailApi(reviewId);
      if (res?.success) {
        setSelectedReview(res.data);
      } else {
        handleShowToast(res?.message || "Không thể tải chi tiết đánh giá", "error");
      }
    } catch (err) {
      handleShowToast(err?.message || "Không thể tải chi tiết đánh giá", "error");
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    if (!window.confirm("Bạn có chắc muốn xóa đánh giá này?")) return;

    setDeletingId(reviewId);
    try {
      const res = await adminDeleteReviewApi(reviewId);
      if (res?.success) {
        handleShowToast(res.message || "Đã xóa đánh giá", "success");
        if (selectedReview?._id === reviewId) {
          setSelectedReview(null);
        }
        setLoading(true);
        setReloadKey((k) => k + 1);
      } else {
        handleShowToast(res?.message || "Xóa đánh giá thất bại", "error");
      }
    } catch (err) {
      handleShowToast(err?.message || "Xóa đánh giá thất bại", "error");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Quản lý đánh giá phòng trọ
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Theo dõi và kiểm duyệt các đánh giá từ người thuê ({pagination.total} đánh giá).
          </p>
        </div>
      </div>

      {/* Bộ lọc */}
      <div className="flex flex-wrap items-center gap-3 rounded-lg border border-slate-200 bg-white p-4">
        <input
          type="text"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Tìm theo tên người dùng hoặc tên phòng..."
          className="h-9 min-w-[240px] flex-1 rounded-md border border-slate-200 px-3 text-sm outline-none focus:border-teal-600"
        />
        <select
          value={ratingFilter}
          onChange={(e) => handleRatingChange(e.target.value)}
          className="h-9 rounded-md border border-slate-200 px-3 text-sm outline-none focus:border-teal-600"
        >
          {RATING_OPTIONS.map((opt) => (
            <option key={opt.value || "all"} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        {(searchInput || ratingFilter) && (
          <button
            type="button"
            onClick={handleResetFilters}
            className="h-9 rounded-md border border-slate-200 px-3 text-xs font-medium text-slate-600 hover:border-teal-600 hover:text-teal-700"
          >
            Đặt lại
          </button>
        )}
      </div>

      {/* Bảng đánh giá */}
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
                <th className="px-4 py-3">Người đánh giá</th>
                <th className="px-4 py-3">Phòng trọ</th>
                <th className="px-4 py-3">Số sao</th>
                <th className="px-4 py-3">Nội dung</th>
                <th className="px-4 py-3">Ngày tạo</th>
                <th className="px-4 py-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-xs text-slate-500">
                    Đang tải danh sách đánh giá...
                  </td>
                </tr>
              ) : reviews.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-xs text-slate-500">
                    Không có đánh giá nào phù hợp.
                  </td>
                </tr>
              ) : (
                reviews.map((rev) => {
                  const user = rev.userId || {};
                  const room = rev.roomId || {};
                  return (
                    <tr key={rev._id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3">
                        <div className="font-medium text-slate-900">
                          {user.userName || "Người dùng"}
                        </div>
                        <div className="text-xs text-slate-500">
                          {user.email || "—"}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        {room._id ? (
                          <Link
                            to={`/rooms/${room._id}`}
                            className="line-clamp-1 max-w-xs font-medium text-teal-700 hover:underline"
                          >
                            {room.title}
                          </Link>
                        ) : (
                          <span className="text-xs text-slate-400">Phòng đã xóa</span>
                        )}
                        {room.address && (
                          <div className="line-clamp-1 max-w-xs text-xs text-slate-500">
                            {room.address}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-amber-500">
                        {"★".repeat(Number(rev.rating || 0))}
                        <span className="ml-1 text-xs text-slate-500">
                          ({rev.rating}/5)
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <p className="line-clamp-2 max-w-sm text-xs text-slate-700">
                          {rev.comment || "—"}
                        </p>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-xs text-slate-500">
                        {formatDate(rev.createdAt)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            disabled={loadingDetail}
                            onClick={() => handleViewDetail(rev._id)}
                            className="rounded border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-teal-600 hover:text-teal-700"
                          >
                            Chi tiết
                          </button>
                          <button
                            type="button"
                            disabled={deletingId === rev._id}
                            onClick={() => handleDeleteReview(rev._id)}
                            className="rounded border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-medium text-red-600 hover:bg-red-100 disabled:opacity-50"
                          >
                            {deletingId === rev._id ? "Đang xóa..." : "Xóa"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Phân trang */}
        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 text-xs text-slate-600">
            <span>
              Trang {pagination.page} / {pagination.totalPages} (Tổng {pagination.total})
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => {
                  setLoading(true);
                  setPage((p) => Math.max(1, p - 1));
                }}
                className="rounded border border-slate-200 px-3 py-1 font-medium hover:border-teal-600 disabled:opacity-40"
              >
                Trước
              </button>
              <button
                type="button"
                disabled={page >= pagination.totalPages}
                onClick={() => {
                  setLoading(true);
                  setPage((p) => p + 1);
                }}
                className="rounded border border-slate-200 px-3 py-1 font-medium hover:border-teal-600 disabled:opacity-40"
              >
                Sau
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modal chi tiết đánh giá */}
      {selectedReview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-lg rounded-lg border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                Chi tiết đánh giá
              </h3>
              <button
                type="button"
                onClick={() => setSelectedReview(null)}
                className="text-xs font-medium text-slate-500 hover:text-slate-800"
              >
                Đóng
              </button>
            </div>
            <div className="mt-4 space-y-3 text-sm">
              <div>
                <span className="text-xs text-slate-500">Người đánh giá:</span>
                <p className="font-semibold text-slate-900">
                  {selectedReview.userId?.userName || "Người dùng"} (
                  {selectedReview.userId?.email || "—"})
                </p>
              </div>
              <div>
                <span className="text-xs text-slate-500">Phòng trọ:</span>
                <p className="font-semibold text-slate-900">
                  {selectedReview.roomId?.title || "Phòng đã xóa"}
                </p>
                {selectedReview.roomId?.address && (
                  <p className="text-xs text-slate-500">
                    {selectedReview.roomId.address}
                  </p>
                )}
              </div>
              <div>
                <span className="text-xs text-slate-500">Đánh giá:</span>
                <p className="text-amber-500">
                  {"★".repeat(Number(selectedReview.rating || 0))} ({selectedReview.rating}/5)
                </p>
              </div>
              <div>
                <span className="text-xs text-slate-500">Nội dung:</span>
                <p className="mt-1 rounded-md bg-slate-50 p-3 text-slate-700">
                  {selectedReview.comment || "Không có nội dung"}
                </p>
              </div>
              <p className="text-xs text-slate-400">
                Ngày tạo: {formatDate(selectedReview.createdAt)}
              </p>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => handleDeleteReview(selectedReview._id)}
                className="rounded-md bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700"
              >
                Xóa đánh giá
              </button>
              <button
                type="button"
                onClick={() => setSelectedReview(null)}
                className="rounded-md border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminReviews;
