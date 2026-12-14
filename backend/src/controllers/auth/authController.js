import {
  authUserService,
  loginService,
  logoutService,
  refreshTokenService,
  registerService,
  oAuthGoogleService,
  forgotPasswordService,
  verificationForgotPasswordService,
  changePasswordService,
  resetPasswordService,
} from "../../services/authService.js";
import ApiError from "../../utils/ApiError.js";

const loginController = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await loginService(email, password);

    res.status(200).json({
      statusCode: 200,
      success: true,
      data: user,
      message: "Đăng nhập thành công",
    });
  } catch (error) {
    next(new ApiError(400, error.message || error));
  }
};

const registerController = async (req, res, next) => {
  try {
    const { userName, email, password } = req.body;
    const user = await registerService(userName, email, password);
    res.status(201).json({
      statusCode: 201,
      success: true,
      data: user,
      message: "Đăng ký thành công",
    });
  } catch (error) {
    next(new ApiError(400, error.message || error));
  }
};

const logoutController = async (req, res, next) => {
  try {
    const { id } = req.user;
    const message = await logoutService(id);
    res.status(200).json({
      statusCode: 200,
      success: true,
      message,
    });
  } catch (error) {
    next(new ApiError(400, error.message || error));
  }
};

const refreshTokenController = async (req, res, next) => {
  try {
    const { refreshtoken } = req.body;
    const accessToken = await refreshTokenService(refreshtoken);
    res.status(200).json({
      statusCode: 200,
      success: true,
      accessToken,
      message: "Refresh token hợp lệ",
    });
  } catch (error) {
    next(new ApiError(400, error.message || error));
  }
};

const authUserController = async (req, res, next) => {
  try {
    const { id } = req.user;
    const user = await authUserService(id);
    res.status(200).json({
      statusCode: 200,
      success: true,
      data: user,
      message: "Xác thực thành công!",
    });
  } catch (error) {
    next(new ApiError(400, error.message || error));
  }
};

const oAuthGoogleController = async (req, res, next) => {
  try {
    const { token } = req.body;

    const result = await oAuthGoogleService(token);

    return res.status(200).json({
      statusCode: 200,
      success: true,
      message: "Đăng nhập Google thành công!",
      data: result,
    });

  } catch (error) {
    next(error);
  }
};

const forgotPasswordController = async (req, res, next) => {
  try {
    const { email } = req.body;
    const result = await forgotPasswordService(email);

    res.status(200).json({
      statusCode: 200,
      success: true,
      data: result,
      message: "Gửi email đặt lại mật khẩu thành công!",
    });
  } catch (error) {
    next(new ApiError(400, error.message || error));
  }
};

const verificationForgotPasswordController = async (req, res, next) => {
  try {
    const { token } = req.params;
    const result = await verificationForgotPasswordService(token);

    res.status(200).json({
      statusCode: 200,
      success: true,
      data: result,
      message: "Xác minh token thành công!",
    });
  } catch (error) {
    next(new ApiError(400, error.message || error));
  }
};

const changePasswordController = async (req, res, next) => {
  try {
    const { oldPassword, newPassword } = req.body;

    const result = await changePasswordService(
      req.user.email,
      oldPassword,
      newPassword
    );

    res.status(200).json({
      statusCode: 200,
      success: true,
      data: result,
      message: "Đổi mật khẩu thành công!",
    });
  } catch (error) {
    next(new ApiError(400, error.message || error));
  }
};

const resetPasswordController = async (req, res, next) => {
  try {
    const { token, newPassword } = req.body;

    const result = await resetPasswordService(token, newPassword);

    res.status(200).json({
      statusCode: 200,
      success: true,
      data: result,
      message: "Đặt lại mật khẩu thành công!",
    });
  } catch (error) {
    next(new ApiError(400, error.message || error));
  }
};

export {
  loginController,
  registerController,
  logoutController,
  refreshTokenController,
  authUserController,
  oAuthGoogleController,
  forgotPasswordController,
  verificationForgotPasswordController,
  changePasswordController,
  resetPasswordController,
};
//