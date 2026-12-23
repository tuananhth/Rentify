
import mongoose from "mongoose";
import redis from "../configs/redis.js";
import categoryModel from "../models/categoryModel.js";
import roomModel from "../models/roomModel.js";
import ApiError from "../utils/ApiError.js";

const SORT_MAP = {
  newest: { createdAt: -1 },
  "price-asc": { price: 1 },
  "price-desc": { price: -1 },
  "area-desc": { area: -1 },
};

const getRoomService = async (query = {}) => {
  try {
    const {
      categoryId,
      address,
      search,
      minPrice,
      maxPrice,
      minArea,
      maxArea,
      sort = "newest",
    } = query;

    const filter = { status: "available" };

    if (categoryId) filter.categoryId = categoryId;
    if (address) filter.address = new RegExp(address, "i");
    if (search) {
      const searchRegex = new RegExp(search, "i");
      filter.$or = [{ title: searchRegex }, { address: searchRegex }];
    }

    if (minPrice !== undefined && minPrice !== "") {
      filter.price = { ...filter.price, $gte: Number(minPrice) };
    }
    if (maxPrice !== undefined && maxPrice !== "") {
      filter.price = { ...filter.price, $lte: Number(maxPrice) };
    }
    if (minArea !== undefined && minArea !== "") {
      filter.area = { ...filter.area, $gte: Number(minArea) };
    }
    if (maxArea !== undefined && maxArea !== "") {
      filter.area = { ...filter.area, $lte: Number(maxArea) };
    }

    const sortOption = SORT_MAP[sort] || SORT_MAP.newest;

    const cacheKey = `rooms:${JSON.stringify(query)}`;
    const cachedRooms = await redis.get(cacheKey);

    if (cachedRooms) {
      return JSON.parse(cachedRooms);
    }

    const rooms = await roomModel
      .find(filter)
      .populate("categoryId", "name")
      .populate("ownerId", "userName avatar phone")
      .sort(sortOption)
      .lean();

    await redis.set(cacheKey, JSON.stringify(rooms), "EX", 3600);

    return rooms;
  } catch (error) {
    throw new ApiError(500, error.message || "Không thể lấy danh sách phòng trọ");
  }
};

const getMyRoomsService = async (ownerId) => {
  try {
    const rooms = await roomModel
      .find({ ownerId })
      .populate("categoryId", "name")
      .populate("ownerId", "userName avatar phone")
      .sort({ createdAt: -1 })
      .lean();

    return rooms;
  } catch (error) {
    throw new ApiError(500, error.message || "Không thể lấy danh sách phòng của bạn");
  }
};

const getRoomByIdService = async (id) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new ApiError(400, "ID phòng trọ không hợp lệ");
    }

    const room = await roomModel
      .findById(id)
      .populate("categoryId", "name")
      .populate("ownerId", "userName avatar phone email")
      .lean();

    if (!room) {
      throw new ApiError(404, "Phòng trọ không tồn tại");
    }

    return room;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(500, error.message || "Không thể lấy chi tiết phòng trọ");
  }
};

const createRoomService = async (data, ownerId) => {
  try {
    const category = await categoryModel.findById(data.categoryId);

    if (!category) {
      throw new ApiError(404, "Danh mục không tồn tại");
    }

    const room = await roomModel.create({
      ...data,
      ownerId,
    });

    const keys = await redis.keys("rooms:*");
    if (keys.length > 0) await redis.del(...keys);

    return room;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(500, error.message || "Không thể tạo phòng trọ");
  }
};

const updateRoomService = async (id, data, ownerId) => {
  try {
    const room = await roomModel.findOne({
      _id: id,
      ownerId,
    });

    if (!room) {
      throw new ApiError(404, "Phòng trọ không tồn tại hoặc bạn không có quyền cập nhật");
    }

    if (data.categoryId) {
      const category = await categoryModel.findById(data.categoryId);

      if (!category) {
        throw new ApiError(404, "Danh mục không tồn tại");
      }
    }

    const updateData = { ...data };
    delete updateData.ownerId;

    const updatedRoom = await roomModel.findByIdAndUpdate(
      id,
      updateData,
      {
        new: true,
        runValidators: true,
      }
    )
      .populate("categoryId", "name")
      .populate("ownerId", "userName");

    const keys = await redis.keys("rooms:*");
    if (keys.length > 0) await redis.del(...keys);

    return updatedRoom;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(500, error.message || "Không thể cập nhật phòng trọ");
  }
};

const deleteRoomService = async (id, ownerId) => {
  try {
    const room = await roomModel.findOne({
      _id: id,
      ownerId,
    });

    if (!room) {
      throw new ApiError(404, "Phòng trọ không tồn tại hoặc bạn không có quyền xóa");
    }

    await roomModel.findByIdAndDelete(id);

    const keys = await redis.keys("rooms:*");
    if (keys.length > 0) await redis.del(...keys);

    return room;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(500, error.message || "Không thể xóa phòng trọ");
  }
};

export {
  getRoomService,
  getMyRoomsService,
  getRoomByIdService,
  createRoomService,
  updateRoomService,
  deleteRoomService,
};