
import userModel from "../models/userModel.js";
import ApiError from "../utils/ApiError.js";
import bcrypt from "bcryptjs";

const setUserOnlineService = async (userId = '') => {

  try {

    const user = await userModel.findById(userId);
    if (!user) throw new ApiError(404, 'User không tồn tại!');
    const updateUserOnline = await userModel.updateOne({ _id: userId }, { $set: { isOnline: true } });
    return updateUserOnline;

  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(500, error.message || 'Đã xảy ra lỗi!');
  }

};

const setUserOfflineService = async (userId = '') => {

  try {

    const user = await userModel.findById(userId);
    if (!user) throw new ApiError(404, 'User không tồn tại!');
    const updateUserOffline = await userModel.updateOne({ _id: userId }, { $set: { isOnline: false } });
    return updateUserOffline;

  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(500, error.message || 'Đã xảy ra lỗi!');
  }

};

const updateProfileService = async (userId = '', userName = '', phone = '', avatar = '') => {

  try {

    const user = await userModel.findById(userId).select('-password -refreshToken -__v -status -isDelete -createdAt -updatedAt');
    const hasPhone = await userModel.findOne({ phone });
    if (hasPhone) throw new ApiError(400, 'Số điện thoại đã tồn tại!');
    if (!user) throw new ApiError(404, 'User không tồn tại!');
    user.userName = userName || user.userName;
    user.phone = phone || user.phone;
    user.avatar = avatar || user.avatar;
    await user.save();
    return user;

  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(500, error.message || 'Đã xảy ra lỗi!');
  }

}


export {
  setUserOnlineService,
  setUserOfflineService,
  updateProfileService,
};

//