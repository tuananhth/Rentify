import roomModel from "../../models/roomModel.js";
import ApiError from "../../utils/ApiError.js";

export const adminGetRoomsService = async (query = {}) => {
  try {
    const { search, categoryId, status, page = 1, limit = 10 } = query;
    const filter = {};

    if (categoryId) {
      filter.categoryId = categoryId;
    }

    if (status) {
      filter.status = status;
    }

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { address: { $regex: search, $options: "i" } },
      ];
    }

    const currentPage = Math.max(1, Number(page));
    const currentLimit = Math.min(50, Math.max(1, Number(limit)));

    const rooms = await roomModel.find(filter)
      .populate("categoryId", "name")
      .populate("ownerId", "userName email")
      .sort({ createdAt: -1 })
      .skip((currentPage - 1) * currentLimit)
      .limit(currentLimit);

    const totalRooms = await roomModel.countDocuments(filter);

    return {
      rooms,
      pagination: {
        page: currentPage,
        limit: currentLimit,
        total: totalRooms,
        totalPages: Math.ceil(totalRooms / currentLimit),
      },
    };
  } catch (error) {
    throw new ApiError(400, error.message || "Đã xảy ra lỗi!");
  }
};

export const adminGetRoomDetailService = async (roomId) => {
  try {
    const room = await roomModel.findById(roomId)
      .populate("categoryId", "name")
      .populate("ownerId", "userName email");

    if (!room) {
      throw new ApiError(404, "Không tìm thấy phòng trọ!");
    }

    return room;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(400, error.message || "Đã xảy ra lỗi!");
  }
};

export const adminUpdateRoomService = async (roomId, data) => {
  try {
    const { title, description, categoryId, price, area, address, images, utilities } = data;

    const room = await roomModel.findById(roomId);

    if (!room) {
      throw new ApiError(404, "Không tìm thấy phòng trọ!");
    }

    room.title = title ?? room.title;
    room.description = description ?? room.description;
    room.categoryId = categoryId ?? room.categoryId;
    room.price = price ?? room.price;
    room.area = area ?? room.area;
    room.address = address ?? room.address;
    room.images = images ?? room.images;
    room.utilities = utilities ?? room.utilities;

    await room.save();

    return room;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(400, error.message || "Đã xảy ra lỗi!");
  }
};

export const adminUpdateRoomStatusService = async (roomId, status) => {
  try {
    const room = await roomModel.findById(roomId);

    if (!room) {
      throw new ApiError(404, "Không tìm thấy phòng trọ!");
    }

    room.status = status;
    await room.save();

    return room;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(400, error.message || "Đã xảy ra lỗi!");
  }
};

export const adminDeleteRoomService = async (roomId) => {
  try {
    const room = await roomModel.findByIdAndDelete(roomId);

    if (!room) {
      throw new ApiError(404, "Không tìm thấy phòng trọ!");
    }

    return room;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(400, error.message || "Đã xảy ra lỗi!");
  }
};
