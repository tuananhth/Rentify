import ApiError from "../utils/ApiError.js";

const hostMiddleware = (req, res, next) => {

  if (!req.user) {
    return next(new ApiError(401, "Chưa xác thực người dùng."));
  }

  if (req.user.role?.toLowerCase() !== "host") {
    return next(new ApiError(403, "Chức năng này chỉ dành cho chủ trọ."));
  }

  return next();
};

export default hostMiddleware;
//
