import { useState } from "react";
import { Link } from "react-router-dom";
import { useInfo } from "../../hooks/useInfo";
import AvatarModal from "../../components/common/AvatarModal";

const Feed = () => {
  const { info } = useInfo();
  const isLoggedIn = Object.keys(info || {}).length > 0;
  const isLandlord = info?.role === "landlord";
  const isAdmin = info?.role === "admin";

  const [isAvatarModalOpen, setIsAvatarModalOpen] = useState(false);
  const [postContent, setPostContent] = useState("");
  const [isPublic, setIsPublic] = useState(true);
  const [posts, setPosts] = useState([]);
  const [openCommentId, setOpenCommentId] = useState(null);
  const [commentInputs, setCommentInputs] = useState({});

  const displayName = info?.userName || info?.fullName || info?.email || "";
  const initials = displayName ? displayName.slice(0, 2).toUpperCase() : "RH";

  const handleCreatePost = (e) => {
    e.preventDefault();
    if (!isLoggedIn) return;
    const trimmed = postContent.trim();
    if (!trimmed) return;

    const newPost = {
      id: Date.now(),
      author: displayName,
      avatar: info?.avatar || "",
      initials,
      timeAgo: "Vừa xong",
      isPublic,
      content: trimmed,
      liked: false,
      saved: false,
      comments: [],
    };

    setPosts((prev) => [newPost, ...prev]);
    setPostContent("");
  };

  const toggleLike = (postId) => {
    if (!isLoggedIn) return;
    setPosts((prev) =>
      prev.map((post) =>
        post.id === postId ? { ...post, liked: !post.liked } : post
      )
    );
  };

  const toggleSave = (postId) => {
    if (!isLoggedIn) return;
    setPosts((prev) =>
      prev.map((post) =>
        post.id === postId ? { ...post, saved: !post.saved } : post
      )
    );
  };

  const handleAddComment = (postId) => {
    if (!isLoggedIn) return;
    const text = (commentInputs[postId] || "").trim();
    if (!text) return;

    setPosts((prev) =>
      prev.map((post) => post.id === postId? {...post,comments: [...post.comments,{ id: Date.now(), author: displayName, text },],}: post)
    );
    setCommentInputs((prev) => ({ ...prev, [postId]: "" }));
  };

  return (
    <div className="min-h-screen bg-[#f0f2f5] py-5">
      <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 md:px-6 lg:flex-row lg:items-start">
        {/* left */}
        <aside className="w-full shrink-0 space-y-3 lg:w-[250px]">
          <div className="flex items-center gap-3 rounded border border-gray-200 bg-white p-3 shadow-xs">
            {isLoggedIn ? (
              <>
                {info?.avatar ? (
                  <img
                    src={info.avatar}
                    alt={displayName}
                    className="size-10 shrink-0 rounded-sm border border-gray-200 object-cover"
                  />
                ) : (
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-sm bg-[#f58220] text-sm font-semibold text-white">
                    {initials}
                  </div>
                )}
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold text-rent-primary">
                    {displayName}
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsAvatarModalOpen(true)}
                    className="text-xs text-gray-500 hover:text-gray-700 hover:underline"
                  >
                    Đổi ảnh đại diện
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="flex size-10 shrink-0 items-center justify-center rounded-sm bg-gray-200 text-gray-500">
                  <svg viewBox="0 0 24 24" fill="currentColor" className="size-5">
                    <path fillRule="evenodd" d="M7.5 6a4.5 4.5 0 1 1 9 0 4.5 4.5 0 0 1-9 0ZM3.751 20.105a8.25 8.25 0 0 1 16.498 0 .75.75 0 0 1-.437.695A18.683 18.683 0 0 1 12 22.5c-2.786 0-5.433-.608-7.812-1.7a.75.75 0 0 1-.437-.695Z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold text-gray-700">
                    Khách
                  </div>
                  <Link
                    to="/login"
                    className="text-xs text-[#1877f2] hover:underline"
                  >
                    Đăng nhập để tương tác
                  </Link>
                </div>
              </>
            )}
          </div>

          <div className="rounded border border-gray-200 bg-white shadow-xs">
            <div className="flex items-center gap-2.5 border-b border-gray-100 px-4 py-3 text-sm font-medium text-rent-primary">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6h-5v6H4a1 1 0 0 1-1-1v-9.5Z" />
              </svg>
              <span>Menu</span>
            </div>

            <nav
              className={`py-1.5 *:flex *:w-full *:items-center *:gap-3 *:px-4 *:py-2.5 *:text-left *:text-[13px] *:transition ${
                isLoggedIn
                  ? "*:text-gray-600 *:hover:bg-gray-50 *:hover:text-gray-900"
                  : "*:text-gray-400 *:hover:bg-gray-50 *:hover:text-gray-600"
              }`}
            >
              <Link to={isLoggedIn ? (isAdmin ? "/admin/dashboard" : "/dashboard") : "/login"}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4 shrink-0 text-gray-600">
                  <rect x="3" y="3" width="7" height="7" rx="1" />
                  <rect x="14" y="3" width="7" height="7" rx="1" />
                  <rect x="3" y="14" width="7" height="7" rx="1" />
                  <rect x="14" y="14" width="7" height="7" rx="1" />
                </svg>
                <span>{isAdmin ? "Quản trị hệ thống" : "Trang quản lý"}</span>
              </Link>

              <Link to={isLoggedIn ? "/chat" : "/login"}>
                <svg viewBox="0 0 24 24" fill="currentColor" className="size-4 shrink-0 text-gray-600">
                  <path d="M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H8l-4 3v-3H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm3 5v2h10V9H7Zm0 4v2h7v-2H7Z" />
                </svg>
                <span>Tin nhắn</span>
              </Link>

              <Link to={isLoggedIn ? "/profile" : "/login"}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4 shrink-0 text-gray-600">
                  <rect x="3" y="5" width="18" height="14" rx="2" />
                  <circle cx="9" cy="11" r="2" />
                  <path strokeLinecap="round" d="M6.5 15.5c.6-1.3 1.5-2 2.5-2s1.9.7 2.5 2M14 10h4M14 14h4" />
                </svg>
                <span>Hồ sơ của tôi</span>
              </Link>

              <Link to={isLoggedIn ? "/bookings" : "/login"}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4 shrink-0 text-gray-600">
                  <rect x="3" y="4" width="18" height="17" rx="2" />
                  <path strokeLinecap="round" d="M8 2v4M16 2v4M3 10h18" />
                </svg>
                <span>Lịch hẹn</span>
              </Link>

              <Link to={isLoggedIn ? "/favorites" : "/login"}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4 shrink-0 text-gray-600">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 20.5s-7.5-4.35-9.5-8.9C1.1 8.4 3.2 5 6.8 5c2 0 3.7 1.1 5.2 2.9C13.5 6.1 15.2 5 17.2 5c3.6 0 5.7 3.4 4.3 6.6-2 4.55-9.5 8.9-9.5 8.9Z" />
                </svg>
                <span>Yêu thích</span>
              </Link>

              <Link to={isLoggedIn ? "/notifications" : "/login"}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4 shrink-0 text-gray-600">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.4-1.4A2 2 0 0 1 18 14.2V11a6 6 0 1 0-12 0v3.2a2 2 0 0 1-.6 1.4L4 17h5m6 0a3 3 0 1 1-6 0h6Z" />
                </svg>
                <span>Thông báo</span>
              </Link>

              {isLandlord && (
                <>
                  <Link to="/landlord/rooms">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4 shrink-0 text-gray-600">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6" />
                    </svg>
                    <span>Phòng của tôi</span>
                  </Link>

                  <Link to="/landlord/bookings">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4 shrink-0 text-gray-600">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2" />
                    </svg>
                    <span>Duyệt lịch hẹn</span>
                  </Link>
                </>
              )}
            </nav>

            <div className="border-t border-gray-100 px-4 py-3 text-[11px] leading-relaxed text-gray-400">
              <div>
                <a href="#" className="hover:underline">
                  Quyền riêng tư
                </a>{" "}
                |{" "}
                <a href="#" className="hover:underline">
                  Điều khoản sử dụng
                </a>
              </div>
              <div>
                <a href="#" className="hover:underline">
                  Góp ý
                </a>{" "}
                |{" "}
                <a href="#" className="hover:underline">
                  Hỗ trợ
                </a>{" "}
                | RentHouse © {new Date().getFullYear()}
              </div>
            </div>
          </div>
        </aside>

        {/* main */}
        <main className="min-w-0 flex-1 space-y-4">
          <form
            onSubmit={handleCreatePost}
            className="rounded border border-gray-200 bg-white shadow-xs"
          >
            <div className="p-3.5 pb-2">
              <textarea
                rows={3}
                value={postContent}
                onChange={(e) => setPostContent(e.target.value)}
                disabled={!isLoggedIn}
                placeholder={
                  isLoggedIn
                    ? "Chia sẻ suy nghĩ hoặc thông tin của bạn..."
                    : "Đăng nhập để đăng bài viết lên bảng tin..."
                }
                className="w-full resize-y border-0 bg-transparent text-sm text-gray-700 placeholder-gray-400 focus:outline-none disabled:cursor-not-allowed"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 px-3.5 py-2.5">
              <div className="flex items-center gap-4 text-xs text-gray-600">
                <button
                  type="button"
                  disabled={!isLoggedIn}
                  className="flex items-center gap-1.5 hover:text-gray-900 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-3.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                  </svg>
                  <span>Link</span>
                </button>
                <button
                  type="button"
                  disabled={!isLoggedIn}
                  className="flex items-center gap-1.5 hover:text-gray-900 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <svg viewBox="0 0 24 24" fill="currentColor" className="size-3.5">
                    <path d="M4 5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2H4Zm11 4a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3ZM4 16l4.5-5.5 3.5 4 2.5-3L20 16H4Z" />
                  </svg>
                  <span>Hình ảnh</span>
                </button>
                <button
                  type="button"
                  disabled={!isLoggedIn}
                  className="flex items-center gap-1.5 hover:text-gray-900 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <svg viewBox="0 0 24 24" fill="currentColor" className="size-3.5">
                    <path d="M6 2h9l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm8 1.5V8h4.5L14 3.5Z" />
                  </svg>
                  <span>Tài liệu</span>
                </button>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 text-xs text-gray-600">
                  <span>Chỉ follower</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={isPublic}
                    disabled={!isLoggedIn}
                    onClick={() => setIsPublic((prev) => !prev)}
                    className={`relative inline-flex h-4 w-8 shrink-0 cursor-pointer items-center rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                      isPublic ? "bg-[#1877f2]" : "bg-gray-300"
                    }`}
                  >
                    <span
                      className={`inline-block size-3 transform rounded-full bg-white shadow transition-transform ${
                        isPublic ? "translate-x-4" : "translate-x-0.5"
                      }`}
                    />
                  </button>
                  <span>Công khai</span>
                </div>

                {isLoggedIn ? (
                  <button
                    type="submit"
                    disabled={!postContent.trim()}
                    className={`rounded px-4 py-1.5 text-xs font-medium transition ${
                      postContent.trim()
                        ? "bg-[#1877f2] text-white hover:bg-[#166fe5]"
                        : "cursor-not-allowed bg-gray-300 text-gray-600"
                    }`}
                  >
                    Đăng bài
                  </button>
                ) : (
                  <Link
                    to="/login"
                    className="rounded bg-[#1877f2] px-4 py-1.5 text-xs font-medium text-white hover:bg-[#166fe5]"
                  >
                    Đăng nhập
                  </Link>
                )}
              </div>
            </div>
          </form>

          {posts.length === 0 ? (
            <div className="rounded border border-gray-200 bg-white p-8 text-center shadow-xs">
              <div className="mx-auto mb-3 flex size-12 items-center justify-center rounded-full bg-gray-100 text-gray-400">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-6">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 20H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v1m2 13a2 2 0 0 1-2-2V7m2 13a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-2" />
                </svg>
              </div>
              <h3 className="text-sm font-medium text-gray-700">
                Chưa có bài viết nào trên bảng tin
              </h3>
              <p className="mt-1 text-xs text-gray-400">
                Các bài viết mới sẽ hiển thị tại đây.
              </p>
            </div>
          ) : (
            posts.map((post) => (
              <article
                key={post.id}
                className="rounded border border-gray-200 bg-white shadow-xs"
              >
                <div className="flex items-start justify-between px-4 pt-4 pb-2">
                  <div className="flex items-center gap-3">
                    {post.avatar ? (
                      <img
                        src={post.avatar}
                        alt={post.author}
                        className="size-10 shrink-0 rounded-sm border border-gray-200 object-cover"
                      />
                    ) : (
                      <div className="flex size-10 shrink-0 items-center justify-center rounded-sm bg-[#f58220] text-sm font-semibold text-white">
                        {post.initials}
                      </div>
                    )}
                    <div>
                      <div className="text-sm font-semibold text-gray-800">
                        {post.author}
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-gray-400">
                        <span>{post.timeAgo}</span>
                        {post.isPublic && (
                          <svg viewBox="0 0 24 24" fill="currentColor" className="size-3.5 text-gray-500">
                            <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Zm7.93 9h-3.17a15.27 15.27 0 0 0-1.15-5.02A8.03 8.03 0 0 1 19.93 11ZM12 4.07c.83 1.2 1.48 2.9 1.76 4.93h-3.52c.28-2.03.93-3.73 1.76-4.93ZM4.26 14a8.18 8.18 0 0 1 0-4h3.38a16.7 16.7 0 0 0 0 4H4.26Zm.81 2h3.17a15.27 15.27 0 0 0 1.15 5.02A8.03 8.03 0 0 1 5.07 16Zm3.17-8H5.07a8.03 8.03 0 0 1 4.32-5.02A15.27 15.27 0 0 0 8.24 8ZM12 19.93c-.83-1.2-1.48-2.9-1.76-4.93h3.52c-.28 2.03-.93 3.73-1.76 4.93ZM14.34 13H9.66a14.47 14.47 0 0 1 0-2h4.68a14.47 14.47 0 0 1 0 2Zm.27 6.02A15.27 15.27 0 0 0 15.76 14h3.17a8.03 8.03 0 0 1-4.32 5.02Z" />
                          </svg>
                        )}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    aria-label="Tùy chọn bài viết"
                    className="rounded p-1 text-gray-500 hover:bg-gray-100"
                  >
                    <svg viewBox="0 0 24 24" fill="currentColor" className="size-4">
                      <circle cx="5" cy="12" r="1.8" />
                      <circle cx="12" cy="12" r="1.8" />
                      <circle cx="19" cy="12" r="1.8" />
                    </svg>
                  </button>
                </div>

                <div className="px-4 py-2 text-sm text-gray-800 whitespace-pre-wrap">
                  {post.content}
                </div>

                <div className="mx-4 mt-1 flex items-center justify-around border-t border-gray-100 py-2.5 text-xs text-gray-600">
                  <button
                    type="button"
                    onClick={() => toggleLike(post.id)}
                    className={`flex items-center gap-1.5 rounded px-3 py-1 transition hover:bg-gray-50 ${
                      post.liked ? "font-medium text-red-500" : "text-gray-600"
                    }`}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill={post.liked ? "#ef4444" : "none"}
                      stroke={post.liked ? "#ef4444" : "currentColor"}
                      strokeWidth="1.8"
                      className="size-4"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M12 20.5s-7.5-4.35-9.5-8.9C1.1 8.4 3.2 5 6.8 5c2 0 3.7 1.1 5.2 2.9C13.5 6.1 15.2 5 17.2 5c3.6 0 5.7 3.4 4.3 6.6-2 4.55-9.5 8.9-9.5 8.9Z"
                      />
                    </svg>
                    <span>Yêu thích</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setOpenCommentId((prev) =>
                        prev === post.id ? null : post.id
                      )
                    }
                    className="flex items-center gap-1.5 rounded px-3 py-1 text-gray-600 transition hover:bg-gray-50"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H9l-4 3v-3H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z" />
                      <path strokeLinecap="round" d="M8 9h8M8 13h5" />
                    </svg>
                    <span>Bình luận</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleSave(post.id)}
                    className={`flex items-center gap-1.5 rounded px-3 py-1 transition hover:bg-gray-50 ${
                      post.saved ? "font-medium text-amber-600" : "text-gray-600"
                    }`}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill={post.saved ? "currentColor" : "none"}
                      stroke="currentColor"
                      strokeWidth="1.8"
                      className="size-4"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1Z" />
                    </svg>
                    <span>Lưu lại</span>
                  </button>
                </div>

                {openCommentId === post.id && (
                  <div className="space-y-2.5 border-t border-gray-100 bg-gray-50/70 px-4 py-3">
                    {post.comments.map((comment) => (
                      <div
                        key={comment.id}
                        className="rounded bg-white px-3 py-2 text-xs text-gray-700 shadow-2xs"
                      >
                        <span className="font-semibold text-gray-900">
                          {comment.author}:{" "}
                        </span>
                        <span>{comment.text}</span>
                      </div>
                    ))}
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={commentInputs[post.id] || ""}
                        onChange={(e) =>
                          setCommentInputs((prev) => ({
                            ...prev,
                            [post.id]: e.target.value,
                          }))
                        }
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleAddComment(post.id);
                          }
                        }}
                        placeholder="Viết bình luận..."
                        className="flex-1 rounded border border-gray-200 bg-white px-3 py-1.5 text-xs text-gray-700 focus:border-[#1877f2] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleAddComment(post.id)}
                        className="rounded bg-[#1877f2] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#166fe5]"
                      >
                        Gửi
                      </button>
                    </div>
                  </div>
                )}
              </article>
            ))
          )}
        </main>

        {/* right */}
        <aside className="w-full shrink-0 lg:w-[270px]">
          <div className="rounded border border-gray-200 bg-white shadow-xs">
            <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
              <h2 className="text-base font-medium text-gray-700">Upcoming</h2>
              <button
                type="button"
                aria-label="Thêm lịch trình"
                className="flex size-5 items-center justify-center rounded-full bg-gray-600 text-white transition hover:bg-gray-800"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="size-3.5">
                  <path strokeLinecap="round" d="M12 5v14M5 12h14" />
                </svg>
              </button>
            </div>

            <div className="px-4 py-6 text-center text-xs text-gray-400">
              Chưa có sự kiện sắp tới
            </div>
          </div>
        </aside>
        <AvatarModal
          isOpen={isAvatarModalOpen}
          onClose={() => setIsAvatarModalOpen(false)}
        />
      </div>
    </div>
  );
};

export default Feed;