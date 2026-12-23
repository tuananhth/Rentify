import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getChatDetailApi, getMyChatsApi } from "../../apis/chatApi";
import {
  getMessagesApi,
  markAllMessagesAsReadApi,
  sendMessageApi,
} from "../../apis/messageApi";
import { useInfo } from "../../hooks/useInfo";
import { socket } from "../../utils/socket";

const DefaultAvatarIcon = ({ className = "size-5" }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
  >
    <path
      fillRule="evenodd"
      d="M7.5 6a4.5 4.5 0 1 1 9 0 4.5 4.5 0 0 1-9 0ZM3.751 20.105a8.25 8.25 0 0 1 16.498 0 .75.75 0 0 1-.437.695A18.683 18.683 0 0 1 12 22.5c-2.786 0-5.433-.608-7.812-1.7a.75.75 0 0 1-.437-.695Z"
      clipRule="evenodd"
    />
  </svg>
);

const getOtherMember = (chat, currentUserId) => {
  const members = chat?.members || [];
  return (
    members.find((m) => String(m?._id || m) !== String(currentUserId)) ||
    members[0] ||
    null
  );
};

const formatRelativeTime = (dateString) => {
  if (!dateString) return "";
  const diffMs = Date.now() - new Date(dateString).getTime();
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return "Vừa xong";
  if (minutes < 60) return `${minutes} phút`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} giờ`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} ngày`;
  const weeks = Math.floor(days / 7);
  return `${weeks} tuần`;
};

const formatMessageTime = (dateString) => {
  if (!dateString) return "";
  return new Date(dateString).toLocaleTimeString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

const FloatingChatButton = () => {
  const { info, onlineUsers = [] } = useInfo();
  const wrapperRef = useRef(null);
  const messagesEndRef = useRef(null);

  const [open, setOpen] = useState(false);
  const [chats, setChats] = useState([]);
  const [loadingChats, setLoadingChats] = useState(false);
  const [search, setSearch] = useState("");

  const [activeChat, setActiveChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [messageInput, setMessageInput] = useState("");
  const [sending, setSending] = useState(false);

  const isHidden = !info?._id || info?.role === "admin";

  const scrollToBottom = useCallback((behavior = "auto") => {
    messagesEndRef.current?.scrollIntoView({ behavior });
  }, []);

  // Load conversation list when popup opens
  useEffect(() => {
    if (!open || isHidden) return;
    let active = true;
    setLoadingChats(true);
    getMyChatsApi()
      .then((res) => {
        if (!active) return;
        const list = res?.success && Array.isArray(res.data) ? res.data : [];
        setChats(list);
      })
      .catch(() => {
        if (!active) return;
        setChats([]);
      })
      .finally(() => {
        if (active) setLoadingChats(false);
      });

    return () => {
      active = false;
    };
  }, [open, isHidden]);

  // Load messages and join socket room when activeChat changes
  useEffect(() => {
    if (!open || !activeChat?._id || isHidden) return;
    let active = true;
    const chatId = activeChat._id;

    setLoadingMessages(true);
    socket.emit("joinChat", chatId);

    getMessagesApi(chatId, 1, 50)
      .then((res) => {
        if (!active) return;
        const list = res?.data?.messages || [];
        setMessages(Array.isArray(list) ? list : []);
        markAllMessagesAsReadApi(chatId).catch(() => {});
        setChats((prev) =>
          prev.map((c) => (c._id === chatId ? { ...c, unreadCount: 0 } : c))
        );
      })
      .catch(() => {
        if (active) setMessages([]);
      })
      .finally(() => {
        if (active) {
          setLoadingMessages(false);
          setTimeout(() => scrollToBottom("auto"), 0);
        }
      });

    return () => {
      active = false;
      socket.emit("leaveChat", chatId);
    };
  }, [open, activeChat?._id, isHidden, scrollToBottom]);

  // Realtime socket listeners
  useEffect(() => {
    if (isHidden) return;

    const handleNewMessage = (msg) => {
      if (!msg?._id) return;
      const msgChatId = String(msg.chatId);

      // Update conversation preview
      setChats((prev) => {
        const updated = prev.map((c) =>
          String(c._id) === msgChatId
            ? {
                ...c,
                lastMessage: msg,
                lastMessageAt: msg.createdAt,
              }
            : c
        );
        return updated.sort(
          (a, b) =>
            new Date(b.lastMessageAt || b.updatedAt || 0) -
            new Date(a.lastMessageAt || a.updatedAt || 0)
        );
      });

      // Append to open chat window if matching
      if (activeChat && String(activeChat._id) === msgChatId) {
        setMessages((prev) => {
          if (prev.some((m) => String(m._id) === String(msg._id))) return prev;
          return [...prev, msg];
        });
        const senderId = String(msg.userId?._id || msg.userId);
        if (senderId !== String(info?._id)) {
          markAllMessagesAsReadApi(msgChatId).catch(() => {});
        }
        setTimeout(() => scrollToBottom("smooth"), 0);
      }
    };

    const handleMessageUpdated = (msg) => {
      if (!msg?._id) return;
      setMessages((prev) =>
        prev.map((m) => (String(m._id) === String(msg._id) ? { ...m, ...msg } : m))
      );
    };

    const handleMessageRecalled = (msg) => {
      if (!msg?._id) return;
      setMessages((prev) =>
        prev.map((m) =>
          String(m._id) === String(msg._id)
            ? { ...m, content: "", images: [], isRecalled: true }
            : m
        )
      );
    };

    socket.on("newMessage", handleNewMessage);
    socket.on("messageUpdated", handleMessageUpdated);
    socket.on("messageRecalled", handleMessageRecalled);

    return () => {
      socket.off("newMessage", handleNewMessage);
      socket.off("messageUpdated", handleMessageUpdated);
      socket.off("messageRecalled", handleMessageRecalled);
    };
  }, [isHidden, activeChat, info?._id, scrollToBottom]);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  // Allow other pages (e.g., RoomDetail) to open a conversation directly in this popup
  useEffect(() => {
    if (isHidden) return;

    const handleOpenFloatingChat = async (event) => {
      const chatId = event?.detail?.chatId;
      setOpen(true);
      if (!chatId) return;

      setLoadingChats(true);
      try {
        const res = await getMyChatsApi();
        const list = res?.success && Array.isArray(res.data) ? res.data : [];
        setChats(list);

        const found = list.find((c) => String(c._id) === String(chatId));
        if (found) {
          setActiveChat(found);
        } else {
          const detailRes = await getChatDetailApi(chatId);
          if (detailRes?.success && detailRes.data) {
            setActiveChat(detailRes.data);
            setChats((prev) =>
              prev.some((c) => String(c._id) === String(chatId))
                ? prev
                : [detailRes.data, ...prev]
            );
          }
        }
      } catch {
        // Keep popup open on error
      } finally {
        setLoadingChats(false);
      }
    };

    window.addEventListener("openFloatingChat", handleOpenFloatingChat);
    return () => {
      window.removeEventListener("openFloatingChat", handleOpenFloatingChat);
    };
  }, [isHidden]);

  const filteredChats = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    if (!keyword) return chats;
    return chats.filter((chat) => {
      const other = getOtherMember(chat, info?._id);
      const name = (other?.userName || other?.email || "").toLowerCase();
      return name.includes(keyword);
    });
  }, [chats, info?._id, search]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    const content = messageInput.trim();
    if (!content || !activeChat?._id || sending) return;

    setSending(true);
    setMessageInput("");
    try {
      const res = await sendMessageApi(activeChat._id, content);
      if (res?.success && res.data) {
        setMessages((prev) => {
          if (prev.some((m) => String(m._id) === String(res.data._id))) return prev;
          return [...prev, res.data];
        });
        setChats((prev) =>
          prev.map((c) =>
            String(c._id) === String(activeChat._id)
              ? { ...c, lastMessage: res.data, lastMessageAt: res.data.createdAt }
              : c
          )
        );
        setTimeout(() => scrollToBottom("smooth"), 0);
      }
    } catch {
      setMessageInput(content);
    } finally {
      setSending(false);
    }
  };

  if (isHidden) {
    return null;
  }

  const activeOther = activeChat ? getOtherMember(activeChat, info?._id) : null;
  const activeName = activeOther?.userName || activeOther?.email || "Người dùng";
  const activeOnline = activeOther
    ? onlineUsers.includes(String(activeOther._id || activeOther))
    : false;

  return (
    <div ref={wrapperRef} className="fixed right-4 bottom-0 z-40 flex flex-col items-end">
      {open && (
        <div className="mb-2 flex h-[460px] max-h-[calc(100vh-80px)] w-[340px] max-w-[calc(100vw-32px)] flex-col overflow-hidden rounded-xl border border-rent-border bg-rent-surface shadow-[0_8px_30px_rgba(0,0,0,0.16)]">
          {activeChat ? (
            <>
              {/* Mini Chat Header */}
              <div className="flex items-center justify-between border-b border-rent-border px-2.5 py-2">
                <div className="flex min-w-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveChat(null)}
                    title="Quay lại"
                    aria-label="Quay lại danh sách"
                    className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-rent-text-secondary transition-colors hover:bg-rent-background hover:text-rent-text"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="size-4.5"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="m15 18-6-6 6-6" />
                    </svg>
                  </button>

                  <div className="relative flex size-9 shrink-0 items-center justify-center rounded-full">
                    {activeOther?.avatar ? (
                      <img
                        src={activeOther.avatar}
                        alt={activeName}
                        className="size-full rounded-full border border-rent-border object-cover"
                      />
                    ) : (
                      <span className="flex size-full items-center justify-center rounded-full bg-gray-400 text-white">
                        <DefaultAvatarIcon className="size-5" />
                      </span>
                    )}
                    {activeOnline && (
                      <span className="absolute right-0 bottom-0 size-2.5 rounded-full border-2 border-white bg-emerald-500" />
                    )}
                  </div>

                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-rent-text">
                      {activeName}
                    </div>
                    <div className="text-[11px] text-rent-text-secondary">
                      {activeOnline ? "Đang hoạt động" : "Ngoại tuyến"}
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-0.5">
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    title="Đóng"
                    aria-label="Đóng"
                    className="flex size-8 cursor-pointer items-center justify-center rounded-full text-rent-text-secondary transition-colors hover:bg-rent-background hover:text-rent-text"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="size-5"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M18 6 6 18" />
                      <path d="m6 6 12 12" />
                    </svg>
                  </button>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 space-y-2 overflow-y-auto px-3 py-3">
                {loadingMessages ? (
                  <div className="flex h-full items-center justify-center text-xs text-rent-muted">
                    Đang tải tin nhắn...
                  </div>
                ) : messages.length === 0 ? (
                  <div className="flex h-full flex-col items-center justify-center px-4 text-center text-xs text-rent-muted">
                    <p>Bắt đầu cuộc trò chuyện với</p>
                    <p className="mt-0.5 font-semibold text-rent-text">{activeName}</p>
                  </div>
                ) : (
                  messages.map((msg) => {
                    const senderId = String(msg.userId?._id || msg.userId);
                    const isMine = senderId === String(info?._id);

                    return (
                      <div
                        key={msg._id}
                        className={`flex ${isMine ? "justify-end" : "justify-start"}`}
                      >
                        <div
                          title={formatMessageTime(msg.createdAt)}
                          className={`max-w-[78%] rounded-2xl px-3 py-2 text-sm leading-snug break-words ${
                            msg.isRecalled
                              ? "border border-rent-border bg-rent-background text-xs italic text-rent-muted"
                              : isMine
                              ? "bg-rent-primary text-white"
                              : "bg-rent-background text-rent-text"
                          }`}
                        >
                          {msg.isRecalled ? (
                            "Tin nhắn đã thu hồi"
                          ) : (
                            <>
                              {Array.isArray(msg.images) && msg.images.length > 0 && (
                                <div className="mb-1.5 flex flex-col gap-1">
                                  {msg.images.map((img, i) => (
                                    <img
                                      key={img + i}
                                      src={img}
                                      alt="Ảnh tin nhắn"
                                      className="max-h-40 rounded-lg object-cover"
                                    />
                                  ))}
                                </div>
                              )}
                              {msg.content && <span>{msg.content}</span>}
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Composer */}
              <form
                onSubmit={handleSendMessage}
                className="flex items-center gap-2 border-t border-rent-border px-3 py-2.5"
              >
                <input
                  type="text"
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  placeholder="Aa"
                  className="flex-1 rounded-full bg-rent-background px-3.5 py-2 text-sm text-rent-text placeholder:text-rent-muted outline-none focus:ring-1 focus:ring-rent-primary"
                />
                <button
                  type="submit"
                  disabled={!messageInput.trim() || sending}
                  aria-label="Gửi tin nhắn"
                  className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-rent-primary transition-colors hover:bg-rent-primary-light disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="size-4.5"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path d="M2.01 21 23 12 2.01 3 2 10l15 2-15 2z" />
                  </svg>
                </button>
              </form>
            </>
          ) : (
            <>
              {/* List Header */}
              <div className="flex items-center justify-between px-4 pt-3 pb-2">
                <h2 className="text-base font-bold text-rent-text">Đoạn chat</h2>
                <div className="flex items-center gap-0.5">
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    title="Đóng"
                    aria-label="Đóng"
                    className="flex size-8 cursor-pointer items-center justify-center rounded-full text-rent-text-secondary transition-colors hover:bg-rent-background hover:text-rent-text"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="size-5"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M18 6 6 18" />
                      <path d="m6 6 12 12" />
                    </svg>
                  </button>
                </div>
              </div>

              {/* Search */}
              <div className="px-3.5 pb-2.5">
                <div className="relative">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-rent-muted"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="11" cy="11" r="8" />
                    <path d="m21 21-4.3-4.3" />
                  </svg>
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Tìm kiếm đoạn chat"
                    className="w-full rounded-full bg-rent-background py-2 pr-3 pl-9 text-sm text-rent-text placeholder:text-rent-muted outline-none focus:ring-1 focus:ring-rent-primary"
                  />
                </div>
              </div>

              {/* Conversation list */}
              <div className="flex-1 overflow-y-auto px-2 pb-2">
                {loadingChats ? (
                  <div className="flex h-full items-center justify-center text-sm text-rent-muted">
                    Đang tải đoạn chat...
                  </div>
                ) : filteredChats.length === 0 ? (
                  <div className="flex h-full flex-col items-center justify-center px-4 text-center text-sm text-rent-muted">
                    Chưa có đoạn chat nào.
                  </div>
                ) : (
                  <div className="flex flex-col gap-0.5">
                    {filteredChats.map((chat) => {
                      const other = getOtherMember(chat, info?._id);
                      const displayName =
                        other?.userName || other?.email || "Người dùng";
                      const isOnline = onlineUsers.includes(
                        String(other?._id || other)
                      );
                      const lastMsg = chat?.lastMessage;
                      const lastText = lastMsg?.isRecalled
                        ? "Tin nhắn đã thu hồi"
                        : lastMsg?.content ||
                          (lastMsg?.images?.length
                            ? "Đã gửi hình ảnh"
                            : "Bắt đầu cuộc trò chuyện");
                      const timeText = formatRelativeTime(
                        chat?.lastMessageAt || lastMsg?.createdAt || chat?.updatedAt
                      );
                      const isUnread =
                        Number(chat?.unreadCount) > 0 ||
                        (lastMsg &&
                          lastMsg.isRead === false &&
                          String(lastMsg.userId?._id || lastMsg.userId || lastMsg.sender?._id || lastMsg.sender) !==
                            String(info?._id));

                      return (
                        <button
                          key={chat._id}
                          type="button"
                          onClick={() => setActiveChat(chat)}
                          className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-rent-background"
                        >
                          <div className="relative flex size-10 shrink-0 items-center justify-center rounded-full">
                            {other?.avatar ? (
                              <img
                                src={other.avatar}
                                alt={displayName}
                                className="size-full rounded-full border border-rent-border object-cover"
                              />
                            ) : (
                              <span className="flex size-full items-center justify-center rounded-full bg-gray-400 text-white">
                                <DefaultAvatarIcon className="size-6" />
                              </span>
                            )}
                            {isOnline && (
                              <span
                                title="Đang trực tuyến"
                                className="absolute right-0 bottom-0 size-2.5 rounded-full border-2 border-white bg-emerald-500"
                              />
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="truncate text-sm font-semibold text-rent-text">
                              {displayName}
                            </div>
                            <div className="flex items-center gap-1 text-xs text-rent-text-secondary">
                              <span
                                className={`truncate ${
                                  isUnread ? "font-semibold text-rent-text" : ""
                                }`}
                              >
                                {lastText}
                              </span>
                              {timeText && (
                                <span className="shrink-0 text-rent-muted">
                                  · {timeText}
                                </span>
                              )}
                            </div>
                          </div>

                          {isUnread && (
                            <span className="size-2.5 shrink-0 rounded-full bg-rent-primary" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      )}

      {/* Toggle tab button */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Mở danh sách đoạn chat"
        aria-expanded={open}
        className="flex cursor-pointer items-center gap-2 rounded-t-md border border-b-0 border-rent-border bg-rent-surface px-4 py-2.5 text-sm font-semibold text-rent-primary shadow-[0_-2px_12px_rgba(0,0,0,0.12)] transition-colors hover:bg-rent-primary-light"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="size-5"
          viewBox="0 0 24 24"
          fill="currentColor"
        >
          <path d="M20 2H4a2 2 0 0 0-2 2v18l4-4h14a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2ZM7 9h10a1 1 0 1 1 0 2H7a1 1 0 0 1 0-2Zm6 5H7a1 1 0 0 1 0-2h6a1 1 0 1 1 0 2Z" />
        </svg>
        <span>Chat</span>
      </button>
    </div>
  );
};

export default FloatingChatButton;
