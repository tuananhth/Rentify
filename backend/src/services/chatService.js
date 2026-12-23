import mongoose from "mongoose";
import chatModel from "../models/chatModel.js";

export const startChatService = async (userId, receiverId, roomId = null) => {
  if (!mongoose.Types.ObjectId.isValid(receiverId)) {
    throw new Error("Invalid receiver ID");
  }

  if (userId.toString() === receiverId.toString()) {
    throw new Error("Cannot create a chat with yourself");
  }

  if (roomId && !mongoose.Types.ObjectId.isValid(roomId)) {
    throw new Error("Invalid room ID");
  }

  const members = [userId, receiverId];

  const existingChat = await chatModel.findOne({
    members: { $all: members, $size: 2 },
    roomId,
  });

  if (existingChat) {
    return existingChat;
  }

  const chat = await chatModel.create({
    roomId,
    members,
  });

  return chat;
};

export const getMyChatsService = async (userId) => {
  const chats = await chatModel.find({
    members: userId,
  })
    .populate("members", "userName email avatar")
    .populate("roomId")
    .populate("lastMessage")
    .sort({
      lastMessageAt: -1,
      updatedAt: -1,
    });

  return chats;
};

export const getChatDetailService = async (userId, chatId) => {
  if (!mongoose.Types.ObjectId.isValid(chatId)) {
    throw new Error("ID cuộc hội thoại không hợp lệ");
  }

  const chat = await chatModel.findOne({
    _id: chatId,
    members: userId,
  })
    .populate("members", "userName email avatar")
    .populate("roomId")
    .populate("lastMessage");

  if (!chat) {
    throw new Error("Không tìm thấy cuộc hội thoại");
  }

  return chat;
};