
import {
  adminGetReviewsService,
  adminGetReviewDetailService,
  adminDeleteReviewService,
} from "../../services/admin/adminReviewService.js";

export const adminGetReviewsController = async (req, res, next) => {
  try {
    const result = await adminGetReviewsService(req.query);

    res.status(200).json({
      success: true,
      message: "Lấy danh sách đánh giá thành công",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const adminGetReviewDetailController = async (req, res, next) => {
  try {
    const result = await adminGetReviewDetailService(req.params.id);

    res.status(200).json({
      success: true,
      message: "Lấy chi tiết đánh giá thành công",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const adminDeleteReviewController = async (req, res, next) => {
  try {
    const result = await adminDeleteReviewService(req.params.id);

    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};