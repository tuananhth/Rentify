import {
  getRoomService,
  getMyRoomsService,
  getRoomByIdService,
  createRoomService,
  updateRoomService,
  deleteRoomService,
} from "../services/roomService.js";

import ApiError from "../utils/ApiError.js";

const getRoomController = async (req, res, next) => {
  try {
    const rooms = await getRoomService(req.query);

    return res.status(200).json({
      statusCode: 200,
      success: true,
      data: rooms,
      message: "Lấy danh sách phòng trọ thành công",
    });
  } catch (error) {
    next(error);
  }
};

const getMyRoomsController = async (req, res, next) => {
  try {
    const rooms = await getMyRoomsService(req.user.id);

    return res.status(200).json({
      statusCode: 200,
      success: true,
      data: rooms,
      message: "Lấy danh sách phòng của bạn thành công",
    });
  } catch (error) {
    next(error);
  }
};

const getRoomByIdController = async (req, res, next) => {
  try {
    const room = await getRoomByIdService(req.params.id);

    return res.status(200).json({
      statusCode: 200,
      success: true,
      data: room,
      message: "Lấy chi tiết phòng trọ thành công",
    });
  } catch (error) {
    next(error);
  }
};

const createRoomController = async (req, res, next) => {
  try {
    const uploadedImages = Array.isArray(req.files)
      ? req.files.map((file) => file.path).filter(Boolean)
      : [];

    const payload = {
      ...req.body,
      ...(uploadedImages.length > 0 ? { images: uploadedImages } : {}),
    };

    const room = await createRoomService(payload, req.user.id);

    return res.status(201).json({
      statusCode: 201,
      success: true,
      data: room,
      message: "Tạo phòng trọ thành công",
    });
  } catch (error) {
    next(error);
  }
};

const updateRoomController = async (req, res, next) => {
  try {
    const uploadedImages = Array.isArray(req.files)
      ? req.files.map((file) => file.path).filter(Boolean)
      : [];
    const { existingImages, ...restBody } = req.body;

    const payload = { ...restBody };
    if (existingImages !== undefined || uploadedImages.length > 0) {
      payload.images = [
        ...(Array.isArray(existingImages) ? existingImages : []),
        ...uploadedImages,
      ];
    }

    const room = await updateRoomService(
      req.params.id,
      payload,
      req.user.id
    );

    return res.status(200).json({
      statusCode: 200,
      success: true,
      data: room,
      message: "Cập nhật phòng trọ thành công",
    });
  } catch (error) {
    next(error);
  }
};

const deleteRoomController = async (req, res, next) => {
  try {
    const room = await deleteRoomService(req.params.id, req.user.id);

    return res.status(200).json({
      statusCode: 200,
      success: true,
      data: room,
      message: "Xóa phòng trọ thành công",
    });
  } catch (error) {
    next(error);
  }
};

export {
  getRoomController,
  getMyRoomsController,
  getRoomByIdController,
  createRoomController,
  updateRoomController,
  deleteRoomController,
};