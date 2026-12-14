
import {
  adminGetRoomsService,
  adminGetRoomDetailService,
  adminUpdateRoomService,
  adminUpdateRoomStatusService,
  adminDeleteRoomService,
} from "../../services/admin/adminRoomService.js";

const adminGetRoomsController = async (req, res, next) => {
  try {
    const rooms = await adminGetRoomsService(req.query);

    res.status(200).json({
      statusCode: 200,
      success: true,
      data: rooms,
      message: "Lấy danh sách phòng trọ thành công!",
    });
  } catch (error) {
    next(error);
  }
};

const adminGetRoomDetailController = async (req, res, next) => {
  try {
    const room = await adminGetRoomDetailService(req.params.roomId);

    res.status(200).json({
      statusCode: 200,
      success: true,
      data: room,
      message: "Lấy thông tin phòng trọ thành công!",
    });
  } catch (error) {
    next(error);
  }
};

const adminUpdateRoomController = async (req, res, next) => {
  try {
    const room = await adminUpdateRoomService(req.params.roomId, req.body);

    res.status(200).json({
      statusCode: 200,
      success: true,
      data: room,
      message: "Cập nhật phòng trọ thành công!",
    });
  } catch (error) {
    next(error);
  }
};

const adminUpdateRoomStatusController = async (req, res, next) => {
  try {
    const room = await adminUpdateRoomStatusService(req.params.roomId, req.body.status);

    res.status(200).json({
      statusCode: 200,
      success: true,
      data: room,
      message: "Cập nhật trạng thái phòng trọ thành công!",
    });
  } catch (error) {
    next(error);
  }
};

const adminDeleteRoomController = async (req, res, next) => {
  try {
    const room = await adminDeleteRoomService(req.params.roomId);

    res.status(200).json({
      statusCode: 200,
      success: true,
      data: room,
      message: "Xóa phòng trọ thành công!",
    });
  } catch (error) {
    next(error);
  }
};

export {
  adminGetRoomsController,
  adminGetRoomDetailController,
  adminUpdateRoomController,
  adminUpdateRoomStatusController,
  adminDeleteRoomController,
};
//