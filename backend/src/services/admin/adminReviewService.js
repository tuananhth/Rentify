import reviewModel from "../../models/reviewModel.js";
import ApiError from "../../utils/ApiError.js";
import mongoose from "mongoose";

export const adminGetReviewsService = async (query = {}) => {
  try {
    const { search, rating, page = 1, limit = 10 } = query;

    const filter = {};

    if (rating) {
      filter.rating = Number(rating);
    }

    if (search) {
      const users = await mongoose.model("users")
        .find({
          userName: { $regex: search, $options: "i" },
        })
        .select("_id");

      const rooms = await mongoose.model("rooms")
        .find({
          title: { $regex: search, $options: "i" },
        })
        .select("_id");

      filter.$or = [
        { userId: { $in: users.map((user) => user._id) } },
        { roomId: { $in: rooms.map((room) => room._id) } },
      ];
    }

    const currentPage = Math.max(1, Number(page));
    const pageLimit = Math.min(50, Math.max(1, Number(limit)));

    const [reviews, total] = await Promise.all([
      reviewModel
        .find(filter)
        .populate("userId", "userName email avatar")
        .populate("roomId", "title address")
        .sort({ createdAt: -1 })
        .skip((currentPage - 1) * pageLimit)
        .limit(pageLimit),

      reviewModel.countDocuments(filter),
    ]);

    return {
      reviews,
      pagination: {
        total,
        page: currentPage,
        limit: pageLimit,
        totalPages: Math.ceil(total / pageLimit),
      },
    };
  } catch (error) {
    throw new ApiError(
      500,
      error.message || "Không thể lấy danh sách đánh giá",
    );
  }
};

export const adminGetReviewDetailService = async (id) => {
  try {
    const review = await reviewModel
      .findById(id)
      .populate("userId", "userName email avatar")
      .populate("roomId", "title address");

    if (!review) {
      throw new ApiError(404, "Không tìm thấy đánh giá");
    }

    return review;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(500, error.message);
  }
};

export const adminDeleteReviewService = async (id) => {
  try {
    const review = await reviewModel.findByIdAndDelete(id);

    if (!review) {
      throw new ApiError(404, "Không tìm thấy đánh giá");
    }

    return {
      message: "Xóa đánh giá thành công",
    };
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(500, error.message);
  }
};
