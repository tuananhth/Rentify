import mongoose from "mongoose";
import bookingModel from "../models/bookingModel.js";
import roomModel from "../models/roomModel.js";
import ApiError from "../utils/ApiError.js";
import reminderJobQueue from "../queues/reminderJobQueue.js";
import formattedDate from "../utils/formattedDate.js";

export const createBookingService = async (renterId, data) => {
  const { roomId, bookingDate, bookingTime, note } = data;

  if (!mongoose.Types.ObjectId.isValid(roomId))
    throw new ApiError(400, "ID phòng không hợp lệ");

  const room = await roomModel.findById(roomId);

  if (!room) throw new ApiError(404, "Không tìm thấy phòng");

  if (room.status !== "available") {
    throw new ApiError(400, "Phòng hiện không khả dụng");
  }

  if (room.ownerId.toString() === renterId.toString()) {
    throw new ApiError(403, "Bạn không thể đặt lịch xem phòng của chính mình");
  }

  if (!bookingDate || isNaN(new Date(bookingDate).getTime())) {
    throw new ApiError(400, "Ngày đặt lịch không hợp lệ");
  }

  if (!bookingTime || !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(bookingTime))
    throw new ApiError(400, "Giờ đặt lịch không hợp lệ");

  const date = new Date(bookingDate);
  const [hours, minutes] = bookingTime.split(":").map(Number);
  date.setHours(hours, minutes, 0, 0);

  if (date <= new Date()) {
    throw new ApiError(400, "Thời gian đặt lịch phải ở tương lai");
  }

  const existingBooking = await bookingModel.findOne({
    renterId,
    roomId,
    status: { $in: ["pending", "confirmed"] },
  });

  if (existingBooking) {
    throw new ApiError(400, "Bạn đã có yêu cầu đặt lịch cho phòng này");
  }

  const booking = await bookingModel.create({
    renterId,
    roomId,
    ownerId: room.ownerId,
    bookingDate: new Date(bookingDate),
    bookingTime,
    note,
    status: "pending",
  });

  return booking;
};

export const getMyBookingsService = async (renterId, page = 1, limit = 10, status) => {
  const filter = { renterId };

  if (status) {
    if (!["pending", "confirmed", "rejected", "cancelled", "completed"].includes(status)) {
      throw new ApiError(400, "Trạng thái đặt lịch không hợp lệ");
    }
    filter.status = status;
  }

  page = Math.max(1, Number(page) || 1);
  limit = Math.min(50, Math.max(1, Number(limit) || 10));

  const skip = (page - 1) * limit;

  const [bookings, total] = await Promise.all([
    bookingModel.find(filter)
      .populate("roomId")
      .populate("ownerId", "userName email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),

    bookingModel.countDocuments(filter),
  ]);

  return {
    bookings,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const getBookingDetailService = async (renterId, bookingId) => {
  if (!mongoose.Types.ObjectId.isValid(bookingId)) {
    throw new ApiError(400, "ID đặt lịch không hợp lệ");
  }

  const booking = await bookingModel.findOne({
    _id: bookingId,
    renterId,
  })
    .populate("roomId")
    .populate("ownerId", "userName email");

  if (!booking) {
    throw new ApiError(404, "Không tìm thấy yêu cầu đặt lịch");
  }

  return booking;
};

export const cancelBookingService = async (renterId, bookingId) => {
  if (!mongoose.Types.ObjectId.isValid(bookingId))
    throw new ApiError(400, "ID đặt lịch không hợp lệ");

  const booking = await bookingModel.findOne({
    _id: bookingId,
    renterId,
  });

  if (!booking) throw new ApiError(404, "Không tìm thấy yêu cầu đặt lịch");

  if (booking.status === "cancelled") {
    throw new ApiError(400, "Yêu cầu đặt lịch đã được hủy");
  }

  if (booking.status === "rejected") {
    throw new ApiError(400, "Yêu cầu đã bị từ chối, không thể hủy");
  }

  if (booking.status === "completed") {
    throw new ApiError(400, "Yêu cầu đã hoàn thành, không thể hủy");
  }

  if (booking.status === "confirmed") {
    const date = new Date(booking.bookingDate);
    const [hours, minutes] = booking.bookingTime.split(":").map(Number);
    date.setHours(hours, minutes, 0, 0);

    if (date <= new Date()) {
      throw new ApiError(400, "Không thể hủy sau thời gian đặt lịch");
    }
  }

  if (!["pending", "confirmed"].includes(booking.status)) {
    throw new ApiError(400, "Trạng thái hiện tại không cho phép hủy");
  }

  booking.status = "cancelled";
  await booking.save();

  const job = await reminderJobQueue.getJob(`booking-${booking._id}`);

  if (job) {
    await job.remove();
  }

  return booking;
};

export const getLandlordBookingsService = async (ownerId, page = 1, limit = 10, status) => {
  const filter = { ownerId };

  if (status) {
    if (!["pending", "confirmed", "rejected", "cancelled", "completed"].includes(status)) {
      throw new ApiError(400, "Trạng thái đặt lịch không hợp lệ");
    }
    filter.status = status;
  }

  page = Math.max(1, Number(page) || 1);
  limit = Math.min(50, Math.max(1, Number(limit) || 10));

  const skip = (page - 1) * limit;

  const [bookings, total] = await Promise.all([
    bookingModel.find(filter)
      .populate("renterId", "userName email")
      .populate("roomId")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),

    bookingModel.countDocuments(filter),
  ]);

  return {
    bookings,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const getLandlordBookingDetailService = async (ownerId, bookingId) => {
  if (!mongoose.Types.ObjectId.isValid(bookingId))
    throw new ApiError(400, "ID đặt lịch không hợp lệ");

  const booking = await bookingModel.findOne({
    _id: bookingId,
    ownerId,
  })
    .populate("renterId", "userName email")
    .populate("roomId");

  if (!booking) throw new ApiError(404, "Không tìm thấy yêu cầu đặt lịch");

  return booking;
};

export const confirmBookingService = async (ownerId, bookingId) => {
  if (!mongoose.Types.ObjectId.isValid(bookingId)) {
    throw new ApiError(400, "ID đặt lịch không hợp lệ");
  }

  const booking = await bookingModel
    .findOne({
      _id: bookingId,
      ownerId,
    })
    .populate("renterId", "email")
    .populate("roomId", "title address");

  if (!booking) throw new ApiError(404, "Không tìm thấy yêu cầu đặt lịch");

  if (booking.status !== "pending") {
    throw new ApiError(400, "Chỉ có thể xác nhận yêu cầu đang chờ xử lý");
  }

  const date = new Date(booking.bookingDate);
  const [hours, minutes] = booking.bookingTime.split(":").map(Number);
  date.setHours(hours, minutes, 0, 0);

  if (date <= new Date()) {
    throw new ApiError(400, "Thời gian lịch hẹn đã qua");
  }

  booking.status = "confirmed";
  await booking.save();

  const reminderTime = date.getTime() - 60 * 60 * 1000;
  const delay = reminderTime - Date.now();

  if (delay > 0) {
    await reminderJobQueue.add(
      "remind-booking",
      {
        title: booking.roomId.title,
        email: booking.renterId.email,
        address: booking.roomId.address,
        time: formattedDate(date),
      },
      {
        jobId: `booking-${booking._id}`,
        delay,
        attempts: 3,
        backoff: {
          type: "exponential",
          delay: 5000,
        },
        removeOnComplete: true,
      }
    );
  }

  return booking;
};

export const rejectBookingService = async (ownerId, bookingId) => {
  if (!mongoose.Types.ObjectId.isValid(bookingId)) {
    throw new ApiError(400, "ID đặt lịch không hợp lệ");
  }

  const booking = await bookingModel.findOne({
    _id: bookingId,
    ownerId,
  });

  if (!booking)
    throw new ApiError(404, "Không tìm thấy yêu cầu đặt lịch");

  if (booking.status !== "pending") {
    throw new ApiError(400, "Chỉ có thể từ chối yêu cầu đang chờ xử lý");
  }

  booking.status = "rejected";
  await booking.save();

  return booking;
};

export const completeBookingService = async (ownerId, bookingId) => {
  if (!mongoose.Types.ObjectId.isValid(bookingId))
    throw new ApiError(400, "ID đặt lịch không hợp lệ");

  const booking = await bookingModel.findOne({
    _id: bookingId,
    ownerId,
  });

  if (!booking)
    throw new ApiError(404, "Không tìm thấy yêu cầu đặt lịch");

  if (booking.status !== "confirmed") {
    throw new ApiError(400, "Chỉ có thể hoàn tất lịch đã được xác nhận");
  }

  const date = new Date(booking.bookingDate);
  const [hours, minutes] = booking.bookingTime.split(":").map(Number);
  date.setHours(hours, minutes, 0, 0);

  if (date > new Date()) {
    throw new ApiError(400, "Chưa đến thời gian hoàn tất lịch xem phòng");
  }

  booking.status = "completed";
  await booking.save();

  const job = await reminderJobQueue.getJob(`booking-${booking._id}`);

  if (job) {
    await job.remove();
  }

  return booking;
};