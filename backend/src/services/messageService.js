import messageModel from "../models/messageModel.js";
import chatModel from "../models/chatModel.js";
import { io } from "../configs/socket.js";

export const sendMessageService = async (chatId, userId, data) => {
  const chat = await chatModel.findById(chatId);

  if (!chat) throw new Error("Không tìm thấy cuộc hội thoại");
  if (!chat.members.some((id) => id.toString() === userId.toString())) {
    throw new Error("Bạn không phải thành viên của cuộc hội thoại");
  }

  const content = data.content || "";
  const images = data.images || [];

  if (!content && !images.length) {
    throw new Error("Nội dung hoặc hình ảnh tin nhắn không được để trống");
  }

  const message = await messageModel.create({
    chatId,
    userId,
    content,
    images,
  });

  chat.lastMessage = message._id;
  chat.lastMessageAt = message.createdAt;
  await chat.save();

  const populatedMessage = await messageModel
    .findById(message._id)
    .populate("userId", "userName avatar");

  io.to(`chat:${chatId}`).emit("newMessage", populatedMessage);
  chat.members.forEach((memberId) => {
    io.to(`user:${memberId}`).emit("newMessage", populatedMessage);
  });

  return populatedMessage || message;
};

export const getMessagesService = async (chatId, userId, query) => {
  const chat = await chatModel.findById(chatId);

  if (!chat) throw new Error("Không tìm thấy cuộc hội thoại");
  if (!chat.members.some((id) => id.toString() === userId.toString())) {
    throw new Error("Bạn không phải thành viên của cuộc hội thoại");
  }

  const page = Math.max(Number(query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(query.limit) || 20, 1), 100);

  const messages = await messageModel
    .find({ chatId })
    .populate("userId", "userName avatar")
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  const total = await messageModel.countDocuments({ chatId });

  return {
    messages: messages.reverse(),
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const markMessageAsReadService = async (messageId, userId) => {
  const message = await messageModel.findById(messageId);

  if (!message) throw new Error("Không tìm thấy tin nhắn");

  const chat = await chatModel.findById(message.chatId);

  if (!chat) throw new Error("Không tìm thấy cuộc hội thoại");
  if (!chat.members.some((id) => id.toString() === userId.toString())) {
    throw new Error("Bạn không phải thành viên của cuộc hội thoại");
  }

  if (message.userId.toString() !== userId.toString() && !message.isRead) {
    message.isRead = true;
    await message.save();
  }

  return message;
};

export const markAllMessagesAsReadService = async (chatId, userId) => {
  const chat = await chatModel.findById(chatId);

  if (!chat) throw new Error("Không tìm thấy cuộc hội thoại");
  if (!chat.members.some((id) => id.toString() === userId.toString())) {
    throw new Error("Bạn không phải thành viên của cuộc hội thoại");
  }

  await messageModel.updateMany(
    { chatId, userId: { $ne: userId }, isRead: false },
    { $set: { isRead: true } }
  );

  io.to(`chat:${chatId}`).emit("messagesRead", { chatId, readBy: userId });

  return true;
};

export const editMessageService = async (messageId, userId, content) => {
  const message = await messageModel.findOne({ _id: messageId, userId });

  if (!message) {
    throw new Error("Không tìm thấy tin nhắn hoặc bạn không có quyền chỉnh sửa");
  }

  if (message.isRecalled) throw new Error("Không thể chỉnh sửa tin nhắn đã thu hồi");
  if (!content) throw new Error("Nội dung tin nhắn không được để trống");

  message.content = content;
  message.isEdited = true;

  await message.save();

  io.to(`chat:${message.chatId}`).emit("messageUpdated", message);

  return message;
};

export const recallMessageService = async (messageId, userId) => {
  const message = await messageModel.findOne({ _id: messageId, userId });

  if (!message) {
    throw new Error("Không tìm thấy tin nhắn hoặc bạn không có quyền thu hồi");
  }

  if (message.isRecalled) throw new Error("Tin nhắn đã được thu hồi");

  message.content = "";
  message.images = [];
  message.isRecalled = true;

  await message.save();

  io.to(`chat:${message.chatId}`).emit("messageRecalled", message);

  return message;
};