import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { getChatDetailApi, getMyChatsApi } from "../../apis/chatApi";
import {
  editMessageApi,
  getMessagesApi,
  markAllMessagesAsReadApi,
  recallMessageApi,
  sendMessageApi,
} from "../../apis/messageApi";
import { useInfo } from "../../hooks/useInfo";
import { useToast } from "../../hooks/useToast";

const getInitials = (name = "") => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "RH";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const formatMessageTime = (dateString) => {
  if (!dateString) return "";
  return new Date(dateString).toLocaleTimeString("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getOtherMember = (chat, currentUserId) => {
  const members = chat?.members || [];
  return (
    members.find((m) => (m?._id || m) !== currentUserId) ||
    members[0] ||
    null
  );
};

const Chat = () => {
  const { info } = useInfo();
  const { handleShowToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const queryChatId = searchParams.get("chatId");

  const [conversations, setConversations] = useState([]);
  const [activeChatId, setActiveChatId] = useState(queryChatId || null);
  const [messagesByChat, setMessagesByChat] = useState({});
  const [loadingChats, setLoadingChats] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [messageInput, setMessageInput] = useState("");
  const [editingMessageId, setEditingMessageId] = useState(null);
  const [editingText, setEditingText] = useState("");

  const messagesEndRef = useRef(null);

  const loadChats = useCallback(async () => {
    setLoadingChats(true);
    try {
      const res = await getMyChatsApi();
      const list = res?.success && Array.isArray(res.data) ? res.data : [];

      if (queryChatId && !list.some((c) => c._id === queryChatId)) {
        try {
          const detailRes = await getChatDetailApi(queryChatId);
          if (detailRes?.success && detailRes.data) {
            list.unshift(detailRes.data);
          }
        } catch {
          // Bỏ qua nếu chatId trên URL không hợp lệ
        }
      }

      setConversations(list);

      if (queryChatId && list.some((c) => c._id === queryChatId)) {
        setActiveChatId(queryChatId);
      } else {
        setActiveChatId((prev) => prev || (list.length > 0 ? list[0]._id : null));
      }
    } catch (error) {
      handleShowToast(error?.message || "Không thể tải danh sách trò chuyện", "error");
    } finally {
      setLoadingChats(false);
    }
  }, [queryChatId, handleShowToast]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await getMyChatsApi();
        const list = res?.success && Array.isArray(res.data) ? res.data : [];

        if (queryChatId && !list.some((c) => c._id === queryChatId)) {
          try {
            const detailRes = await getChatDetailApi(queryChatId);
            if (detailRes?.success && detailRes.data) {
              list.unshift(detailRes.data);
            }
          } catch {
            // Bỏ qua nếu chatId trên URL không hợp lệ
          }
        }

        if (!active) return;
        setConversations(list);

        if (queryChatId && list.some((c) => c._id === queryChatId)) {
          setActiveChatId(queryChatId);
        } else {
          setActiveChatId((prev) => prev || (list.length > 0 ? list[0]._id : null));
        }
      } catch (error) {
        if (!active) return;
        handleShowToast(error?.message || "Không thể tải danh sách trò chuyện", "error");
      } finally {
        if (active) setLoadingChats(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [queryChatId, handleShowToast]);

  const loadMessages = useCallback(
    async (chatId) => {
      if (!chatId) return;
      setLoadingMessages(true);
      try {
        const res = await getMessagesApi(chatId, 1, 50);
        if (res?.success) {
          const msgs = res.data?.messages || [];
          setMessagesByChat((prev) => ({ ...prev, [chatId]: msgs }));
        }
        await markAllMessagesAsReadApi(chatId).catch(() => {});
      } catch (error) {
        handleShowToast(error?.message || "Không thể tải tin nhắn", "error");
      } finally {
        setLoadingMessages(false);
      }
    },
    [handleShowToast]
  );

  useEffect(() => {
    if (!activeChatId) return;
    let active = true;

    getMessagesApi(activeChatId, 1, 50)
      .then((res) => {
        if (!active) return;
        if (res?.success) {
          const msgs = res.data?.messages || [];
          setMessagesByChat((prev) => ({ ...prev, [activeChatId]: msgs }));
        }
        markAllMessagesAsReadApi(activeChatId).catch(() => {});
      })
      .catch((error) => {
        if (!active) return;
        handleShowToast(error?.message || "Không thể tải tin nhắn", "error");
      })
      .finally(() => {
        if (active) setLoadingMessages(false);
      });

    return () => {
      active = false;
    };
  }, [activeChatId, handleShowToast]);

  const filteredConversations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return conversations;
    return conversations.filter((c) => {
      const other = getOtherMember(c, info?._id);
      const name = other?.userName || other?.email || "";
      const roomTitle = c.roomId?.title || "";
      return (
        name.toLowerCase().includes(q) || roomTitle.toLowerCase().includes(q)
      );
    });
  }, [conversations, searchQuery, info?._id]);

  const activeChat = useMemo(
    () => conversations.find((c) => c._id === activeChatId) || null,
    [conversations, activeChatId]
  );

  const activeOtherMember = useMemo(
    () => (activeChat ? getOtherMember(activeChat, info?._id) : null),
    [activeChat, info?._id]
  );

  const activeMessages = useMemo(
    () => (activeChatId ? messagesByChat[activeChatId] || [] : []),
    [messagesByChat, activeChatId]
  );

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeChatId, activeMessages.length]);

  const handleSelectChat = (chatId) => {
    setActiveChatId(chatId);
    setEditingMessageId(null);
    setSearchParams({ chatId });
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!activeChat || sending) return;

    const trimmed = messageInput.trim();
    if (!trimmed) return;

    setSending(true);
    try {
      const res = await sendMessageApi(activeChat._id, trimmed, []);
      if (res?.success && res.data) {
        const created = {
          ...res.data,
          userId: {
            _id: info?._id,
            userName: info?.userName || "Bạn",
          },
        };

        setMessagesByChat((prev) => ({
          ...prev,
          [activeChat._id]: [...(prev[activeChat._id] || []), created],
        }));

        setConversations((prev) => {
          const updated = prev.map((c) =>
            c._id === activeChat._id
              ? {
                  ...c,
                  lastMessage: created,
                  lastMessageAt: created.createdAt,
                }
              : c
          );
          return updated.sort(
            (a, b) =>
              new Date(b.lastMessageAt || b.updatedAt) -
              new Date(a.lastMessageAt || a.updatedAt)
          );
        });

        setMessageInput("");
      } else {
        handleShowToast(res?.message || "Gửi tin nhắn thất bại", "error");
      }
    } catch (error) {
      handleShowToast(error?.message || "Gửi tin nhắn thất bại", "error");
    } finally {
      setSending(false);
    }
  };

  const handleStartEdit = (msg) => {
    setEditingMessageId(msg._id);
    setEditingText(msg.content || "");
  };

  const handleSaveEdit = async (msgId) => {
    const trimmed = editingText.trim();
    if (!trimmed || !activeChat) return;

    try {
      const res = await editMessageApi(msgId, trimmed);
      if (res?.success) {
        setMessagesByChat((prev) => ({
          ...prev,
          [activeChat._id]: (prev[activeChat._id] || []).map((m) =>
            m._id === msgId ? { ...m, content: trimmed, isEdited: true } : m
          ),
        }));
        setEditingMessageId(null);
        setEditingText("");
      } else {
        handleShowToast(res?.message || "Chỉnh sửa tin nhắn thất bại", "error");
      }
    } catch (error) {
      handleShowToast(error?.message || "Chỉnh sửa tin nhắn thất bại", "error");
    }
  };

  const handleRecallMessage = async (msgId) => {
    if (!activeChat) return;
    try {
      const res = await recallMessageApi(msgId);
      if (res?.success) {
        setMessagesByChat((prev) => ({
          ...prev,
          [activeChat._id]: (prev[activeChat._id] || []).map((m) =>
            m._id === msgId
              ? {
                  ...m,
                  isRecalled: true,
                  content: "",
                  images: [],
                }
              : m
          ),
        }));
      } else {
        handleShowToast(res?.message || "Thu hồi tin nhắn thất bại", "error");
      }
    } catch (error) {
      handleShowToast(error?.message || "Thu hồi tin nhắn thất bại", "error");
    }
  };

  return (
    <>
      {/* main: khung chat */}
      <main className="min-w-0 flex-1">
        <div className="flex h-[calc(100vh-140px)] min-h-[540px] flex-col overflow-hidden rounded border border-gray-200 bg-white shadow-xs">
          {/* Header khung chat */}
          <div className="flex items-center justify-between gap-3 border-b border-gray-100 px-4 py-3">
            {activeChat ? (
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-sm bg-[#f58220] text-xs font-semibold text-white">
                  {getInitials(activeOtherMember?.userName || activeOtherMember?.email)}
                </div>

                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold text-gray-800">
                    {activeOtherMember?.userName || activeOtherMember?.email || "Người dùng"}
                  </div>
                  <div className="truncate text-xs text-gray-500">
                    {activeChat.roomId?.title
                      ? `Phòng: ${activeChat.roomId.title}`
                      : activeOtherMember?.email || "Đang trò chuyện"}
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-sm font-medium text-gray-500">
                Chưa chọn cuộc trò chuyện
              </div>
            )}

            {activeChat && (
              <button
                type="button"
                onClick={() => loadMessages(activeChat._id)}
                title="Làm mới tin nhắn"
                className="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-gray-500 transition hover:bg-gray-100 hover:text-gray-700"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99" />
                </svg>
              </button>
            )}
          </div>

          {/* Nội dung tin nhắn */}
          <div className="flex-1 space-y-2.5 overflow-y-auto p-4">
            {!activeChat ? (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <div className="mb-3 flex size-12 items-center justify-center rounded-full bg-gray-100 text-gray-400">
                  <svg viewBox="0 0 24 24" fill="currentColor" className="size-6">
                    <path d="M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H8l-4 3v-3H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm3 5v2h10V9H7Zm0 4v2h7v-2H7Z" />
                  </svg>
                </div>
                <p className="text-sm font-medium text-gray-600">
                  Chọn một cuộc trò chuyện ở danh sách Inbox bên phải
                </p>
                <p className="mt-1 text-xs text-gray-400">
                  Nội dung tin nhắn sẽ hiển thị tại đây.
                </p>
              </div>
            ) : loadingMessages ? (
              <div className="flex h-full items-center justify-center text-xs text-gray-400">
                Đang tải tin nhắn...
              </div>
            ) : activeMessages.length === 0 ? (
              <div className="flex h-full items-center justify-center text-xs text-gray-400">
                Chưa có tin nhắn nào. Hãy gửi lời chào!
              </div>
            ) : (
              activeMessages.map((msg) => {
                const senderId = msg.userId?._id || msg.userId;
                const isMe = senderId === info?._id;

                return (
                  <div
                    key={msg._id}
                    className={`group flex flex-col ${
                      isMe ? "items-end" : "items-start"
                    }`}
                  >
                    <div
                      className={`flex max-w-[78%] items-end gap-1.5 ${
                        isMe ? "flex-row-reverse" : "flex-row"
                      }`}
                    >
                      {editingMessageId === msg._id ? (
                        <div className="flex items-center gap-1.5 rounded border border-gray-200 bg-white p-1.5 shadow-xs">
                          <input
                            type="text"
                            value={editingText}
                            onChange={(e) => setEditingText(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                handleSaveEdit(msg._id);
                              } else if (e.key === "Escape") {
                                setEditingMessageId(null);
                              }
                            }}
                            className="w-44 rounded border border-gray-200 px-2 py-1 text-xs text-gray-700 focus:border-[#1877f2] focus:outline-none sm:w-56"
                            autoFocus
                          />
                          <button
                            type="button"
                            onClick={() => handleSaveEdit(msg._id)}
                            className="cursor-pointer rounded bg-[#1877f2] px-2 py-1 text-[11px] font-medium text-white hover:bg-[#166fe5]"
                          >
                            Lưu
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingMessageId(null)}
                            className="cursor-pointer rounded px-2 py-1 text-[11px] text-gray-500 hover:bg-gray-100"
                          >
                            Hủy
                          </button>
                        </div>
                      ) : (
                        <div
                          className={`rounded-lg px-3 py-2 text-[13px] leading-relaxed ${
                            msg.isRecalled
                              ? "border border-gray-200 bg-gray-50 italic text-gray-400"
                              : isMe
                              ? "bg-[#1877f2] text-white"
                              : "bg-gray-100 text-gray-800"
                          }`}
                        >
                          {msg.isRecalled ? (
                            <p>Tin nhắn đã được thu hồi</p>
                          ) : (
                            <>
                              {msg.images?.length > 0 && (
                                <div className="mb-1.5 grid grid-cols-2 gap-1.5">
                                  {msg.images.map((src, idx) => (
                                    <img
                                      key={idx}
                                      src={src}
                                      alt="Ảnh đính kèm"
                                      className="max-h-36 w-full rounded object-cover"
                                    />
                                  ))}
                                </div>
                              )}
                              {msg.content && (
                                <p className="whitespace-pre-wrap break-words">
                                  {msg.content}
                                </p>
                              )}
                              <div
                                className={`mt-1 flex items-center gap-1.5 text-[10px] ${
                                  isMe ? "text-blue-100" : "text-gray-400"
                                }`}
                              >
                                <span>{formatMessageTime(msg.createdAt)}</span>
                                {msg.isEdited && <span>· Đã sửa</span>}
                              </div>
                            </>
                          )}
                        </div>
                      )}

                      {isMe && !msg.isRecalled && editingMessageId !== msg._id && (
                        <div className="flex shrink-0 items-center gap-0.5 opacity-0 transition group-hover:opacity-100">
                          <button
                            type="button"
                            onClick={() => handleStartEdit(msg)}
                            title="Chỉnh sửa"
                            className="cursor-pointer rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                          >
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-3.5">
                              <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.77a4.5 4.5 0 0 1-1.897 1.13l-3.6 1.08 1.08-3.6a4.5 4.5 0 0 1 1.13-1.897l9.567-9.567Z" />
                            </svg>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRecallMessage(msg._id)}
                            title="Thu hồi"
                            className="cursor-pointer rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-red-500"
                          >
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-3.5">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M3 6h18M8 6V4h8v2m-9 0 1 14h8l1-14" />
                            </svg>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Thanh nhập tin nhắn */}
          <form
            onSubmit={handleSendMessage}
            className="flex items-center gap-2.5 border-t border-gray-100 px-3.5 py-2.5"
          >
            <input
              type="text"
              disabled={!activeChat || sending}
              value={messageInput}
              onChange={(e) => setMessageInput(e.target.value)}
              placeholder={
                activeChat
                  ? "Nhập nội dung và ấn ENTER để gửi..."
                  : "Chọn cuộc trò chuyện để nhắn tin..."
              }
              className="min-w-0 flex-1 rounded border border-gray-200 px-3 py-1.5 text-xs text-gray-700 placeholder-gray-400 focus:border-[#1877f2] focus:outline-none disabled:bg-gray-50"
            />
            <button
              type="submit"
              disabled={!activeChat || sending || !messageInput.trim()}
              className="cursor-pointer rounded bg-[#1877f2] px-3.5 py-1.5 text-xs font-medium text-white transition hover:bg-[#166fe5] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {sending ? "Đang gửi..." : "Gửi"}
            </button>
          </form>
        </div>
      </main>

      {/* right: Inbox */}
      <aside className="w-full shrink-0 lg:w-[270px]">
        <div className="flex h-[calc(100vh-140px)] min-h-[540px] flex-col rounded border border-gray-200 bg-white shadow-xs">
          <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
            <h2 className="text-sm font-medium text-gray-700">Inbox</h2>
            <button
              type="button"
              onClick={loadChats}
              className="cursor-pointer text-xs text-gray-500 transition hover:text-gray-800"
            >
              Làm mới
            </button>
          </div>

          <div className="p-3 pb-2">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm kiếm người dùng..."
              className="w-full rounded border border-gray-200 px-3 py-1.5 text-xs text-gray-700 placeholder-gray-400 focus:border-[#1877f2] focus:outline-none"
            />
          </div>

          <div className="flex-1 divide-y divide-gray-100 overflow-y-auto">
            {loadingChats ? (
              <div className="px-4 py-8 text-center text-xs text-gray-400">
                Đang tải hội thoại...
              </div>
            ) : filteredConversations.length === 0 ? (
              <div className="px-4 py-8 text-center text-xs text-gray-400">
                {conversations.length === 0
                  ? "Chưa có cuộc trò chuyện nào"
                  : "Không tìm thấy người dùng"}
              </div>
            ) : (
              filteredConversations.map((chat) => {
                const other = getOtherMember(chat, info?._id);
                const otherName = other?.userName || other?.email || "Người dùng";
                const lastMsg = chat.lastMessage;
                const isSelected = chat._id === activeChatId;

                return (
                  <button
                    key={chat._id}
                    type="button"
                    onClick={() => handleSelectChat(chat._id)}
                    className={`flex w-full cursor-pointer items-center gap-3 px-3.5 py-2.5 text-left transition ${
                      isSelected ? "bg-blue-50/70" : "hover:bg-gray-50"
                    }`}
                  >
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#f58220] text-xs font-semibold text-white">
                      {getInitials(otherName)}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="truncate text-xs font-semibold text-gray-800">
                        {otherName}
                      </div>
                      <div className="truncate text-xs text-gray-500">
                        {lastMsg?.isRecalled
                          ? "Tin nhắn đã được thu hồi"
                          : lastMsg?.content ||
                            (lastMsg?.images?.length
                              ? "[Hình ảnh]"
                              : chat.roomId?.title || "Bắt đầu cuộc trò chuyện")}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      </aside>
    </>
  );
};

export default Chat;
