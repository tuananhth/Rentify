import { adminDashBoardService } from "../../services/admin/adminDashBoardService.js";

const adminDashBoardController = async (req, res, next) => {
  try {
    const stats = await adminDashBoardService();

    res.status(200).json({
      statusCode: 200,
      success: true,
      data: stats,
      message: "Lấy thống kê hệ thống thành công!",
    });
  } catch (error) {
    next(error);
  }
};

export {
  adminDashBoardController,
};
