import mongoose from "mongoose";
import notificationModel from "../models/notificationModel.js";
import ApiError from "../utils/ApiError.js";
import { io } from "../configs/socket.js";

export const createNotificationService = async (userId, data) => {
  const notification = await notificationModel.create({
    userId,
    title: data.title,
    content: data.content,
    type: data.type,
    referenceId: data.referenceId || null,
  });

  io.to(`user:${userId}`).emit("newNotification", notification);

  return notification;
};

export const getMyNotificationsService = async (userId, page = 1, limit = 10) => {
  page = Number(page);
  limit = Number(limit);

  if (!Number.isInteger(page) || page < 1) {
    throw new ApiError(400, "Số trang không hợp lệ.");
  }

  if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
    throw new ApiError(400, "Số lượng thông báo mỗi trang không hợp lệ.");
  }

  const skip = (page - 1) * limit;

  const [notifications, total] = await Promise.all([
    notificationModel.find({ userId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),

    notificationModel.countDocuments({ userId }),
  ]);

  return {
    notifications,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const getUnreadNotificationCountService = async (userId) => {
  return await notificationModel.countDocuments({
    userId,
    isRead: false,
  });
};

export const markNotificationAsReadService = async (notificationId, userId) => {
  if (!mongoose.Types.ObjectId.isValid(notificationId)) {
    throw new ApiError(400, "Notification ID không hợp lệ.");
  }

  const notification = await notificationModel.findOneAndUpdate(
    { _id: notificationId, userId },
    { isRead: true },
    { new: true }
  );

  if (!notification) {
    throw new ApiError(404, "Không tìm thấy thông báo.");
  }

  return notification;
};

export const markAllNotificationsAsReadService = async (userId) => {
  const result = await notificationModel.updateMany(
    { userId, isRead: false },
    { isRead: true }
  );

  return {
    modifiedCount: result.modifiedCount,
  };
};

export const deleteNotificationService = async (notificationId, userId) => {
  if (!mongoose.Types.ObjectId.isValid(notificationId)) {
    throw new ApiError(400, "Notification ID không hợp lệ.");
  }

  const notification = await notificationModel.findOneAndDelete({
    _id: notificationId,
    userId,
  });

  if (!notification) {
    throw new ApiError(404, "Không tìm thấy thông báo.");
  }

  return notification;
};

export const deleteAllNotificationsService = async (userId) => {
  const result = await notificationModel.deleteMany({ userId });

  return {
    deletedCount: result.deletedCount,
  };
};