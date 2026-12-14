import userModel from "../../models/userModel.js";
import roomModel from "../../models/roomModel.js";
import reportModel from "../../models/reportModel.js";
import ApiError from "../../utils/ApiError.js";
import categoryModel from "../../models/categoryModel.js";
import reviewModel from "../../models/reviewModel.js";

const adminDashBoardService = async () => {

  try {
    const totalUsers = await userModel.find({ role: "user", isDelete: null }).countDocuments();
    const totalLandlords = await userModel.find({ role: "landlord", isDelete: null }).countDocuments();
    const totalRooms = await roomModel.find({}).countDocuments();
    const availableRooms = await roomModel.find({ status: "available" }).countDocuments();
    const totalReviews = await reviewModel.find({}).countDocuments();
    const totalReports = await reportModel.find({}).countDocuments();
    const pendingReports = await reportModel.find({ status: "pending" }).countDocuments();
    const totalCategories = await categoryModel.find({}).countDocuments();

    return {
      'totalUsers': totalUsers,
      'totalLandlords': totalLandlords,
      'totalRooms': totalRooms,
      'availableRooms': availableRooms,
      'totalReviews': totalReviews,
      'totalReports': totalReports,
      'pendingReports': pendingReports,
      'totalCategories': totalCategories,
    };
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(500, error.message || "Đã xảy ra lỗi!");
  }
};

export {
  adminDashBoardService,
};
//