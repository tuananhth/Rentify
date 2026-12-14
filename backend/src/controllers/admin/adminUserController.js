import {
  adminGetUsersService,
  adminGetUserDetailService,
  adminDeleteUserService,
} from "../../services/admin/adminUserService.js";

const adminGetUsersController = async (req, res, next) => {
  try {
    const users = await adminGetUsersService(req.query);

    res.status(200).json({
      statusCode: 200,
      success: true,
      data: users,
      message: "Lấy danh sách người dùng thành công!",
    });
  } catch (error) {
    next(error);
  }
};

const adminGetUserDetailController = async (req, res, next) => {
  try {
    const user = await adminGetUserDetailService(req.params.userId);

    res.status(200).json({
      statusCode: 200,
      success: true,
      data: user,
      message: "Lấy thông tin người dùng thành công!",
    });
  } catch (error) {
    next(error);
  }
};

const adminDeleteUserController = async (req, res, next) => {
  try {
    const user = await adminDeleteUserService(req.params.userId, req.user.id);

    res.status(200).json({
      statusCode: 200,
      success: true,
      data: user,
      message: "Xóa tài khoản thành công!",
    });
  } catch (error) {
    next(error);
  }
};

export {
  adminGetUsersController,
  adminGetUserDetailController,
  adminDeleteUserController,
};
//