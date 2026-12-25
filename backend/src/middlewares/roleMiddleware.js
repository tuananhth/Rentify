import ApiError from "../utils/ApiError.js";

const roleMiddleware = (req, res, next) => {
  if (!req.user) {
    return next(new ApiError(401, "Chưa xác thực người dùng."));
  }

  const allowedRoles = ["user", "admin", "host"];
  const currentRole = req.user.role?.toLowerCase();

  if (!allowedRoles.includes(currentRole)) {
    return next(new ApiError(403, "Không đủ quyền truy cập."));
  }

  return next();
};

export default roleMiddleware;