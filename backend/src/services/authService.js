import bcrypt from "bcryptjs";
import jwt from 'jsonwebtoken';
import userModel from "../models/userModel.js";
import { decodedJWT, encodedJWT } from "../utils/jwt.js";
import ApiError from "../utils/ApiError.js";
import redis from "../configs/redis.js";
import env from "../configs/environment.js";
import { mailer } from "../utils/mailer.js";
import { OAuth2Client } from "google-auth-library";

const loginService = async (email, password) => {

  try {

    const isUser = await userModel.findOne({ email, provider: 'LOCAL' });
    if (!isUser || !isUser.password) {
      throw new ApiError(400, 'Email or password not correct!');

    }

    const isPassword = await bcrypt.compare(password, isUser.password);

    if (!isPassword) {
      throw new ApiError(400, 'Email or password not correct!');
    }

    const accessToken = encodedJWT(isUser, 'access_token');
    const refreshToken = encodedJWT(isUser, 'refresh_token');

    // nếu redis lưu refresh token thì lưu TTL 7 ngày
    await redis.set(`refresh:${isUser._id}`, refreshToken, 'EX', env.REDIS_REFRESH_EXPIRES_IN);

    isUser.isOnline = true;
    isUser.lastLoginAt = new Date();
    await isUser.save();

    const res = {
      accessToken,
      refreshToken,
      user: {
        _id: isUser._id,
        userName: isUser.userName,
        email: isUser.email,
        role: isUser.role,
        plan: isUser.plan,
        avatar: isUser.avatar,
        isOnline: isUser.isOnline,
      }
    }

    return res;


  } catch (error) {
    throw new ApiError(400, error || 'Đã xảy ra lỗi trong quá trình đăng nhập!');
  }

};

const registerService = async (userName, email, password) => {

  try {
    const isUser = await userModel.findOne({ email });
    if (isUser) {
      throw new ApiError(400, 'Email đã tồn tại!');
    };

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await userModel.create({ userName, email, password: hashedPassword });
    const res = {
      _id: user._id,
      userName: user.userName,
      email: user.email,
    }
    return res;

  } catch (error) {
    throw new ApiError(400, error || 'Đã xảy ra lỗi trong quá trình đăng ký!');
  }

}

const logoutService = async (userId) => {

  try {

    const isUser = await userModel.findById(userId);

    if (!isUser) {
      throw new ApiError(400, 'User is not exist!');
    }

    // nếu lưu redis thì chỉ xóa thôi
    await redis.del(`refresh:${isUser._id}`);
    await userModel.updateOne({ _id: isUser._id }, { isOnline: false });

    return 'Logout successfully!';

  } catch (error) {
    throw new ApiError(400, error || 'Đã xảy ra lỗi trong quá trình đăng xuất!');
  }

}

const refreshTokenService = async (refreshToken) => {
  try {

    const decoded = decodedJWT(refreshToken, 'refresh_token');
    const userId = decoded.id;

    // nếu lưu redis thì lấy ra và so sánh với refresh token gửi lên 
    const storedToken = await redis.get(`refresh:${userId}`);
    if (!storedToken) throw new ApiError(401, 'Token không hợp lệ hoặc đã hết hạn');
    if (storedToken !== refreshToken) throw new ApiError(401, 'Token không khớp');

    const accessToken = encodedJWT(decoded, 'access_token');

    return accessToken;

  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      const decoded = jwt.decode(refreshToken);

      if (decoded?.id) {
        await redis.del(`refresh:${decoded.id}`);
      }
      throw new ApiError(400, 'Refresh token đã hết hạn');
    }
    throw new ApiError(400, error || 'Đã xảy ra lỗi trong quá trình!');
  }
}

const authUserService = async (id) => {

  try {

    const user = await userModel.findById(id).select('-password -refreshToken -__v -status -isDelete -createdAt -updatedAt');
    if (!user) {
      throw new ApiError(400, 'Người dùng không tồn tại');
    }
    return user;

  } catch (error) {
    throw new ApiError(400, error || 'Đã xảy ra lỗi trong quá trình xác thực!');
  }

}

const oAuthGoogleService = async (token) => {
  try {
    const client = new OAuth2Client(env.GOOGLE_CLIENT_ID);

    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();

    const email = payload.email;
    const name = payload.name;
    const avatar = payload.picture;
    const googleId = payload.sub;

    if (!payload.email_verified) {
      throw new ApiError(400, "Email Google chưa được xác minh!");
    }

    let user = await userModel.findOne({ googleId });

    if (user && user.provider !== 'GOOGLE') {
      throw new ApiError(400, 'Tài khoản đã tồn tại');
    }

    if (!user) {
      user = await userModel.findOne({ email });

      if (user) {
        throw new ApiError(400, "Tài khoản đã tồn tại!");
      }

      user = await userModel.create({
        userName: name,
        email,
        avatar,
        googleId,
        provider: "GOOGLE",
      });
    }

    const accessToken = encodedJWT(user, "access_token");
    const refreshToken = encodedJWT(user, "refresh_token");

    await redis.set(`refresh:${user._id}`, refreshToken, "EX", env.REDIS_REFRESH_EXPIRES_IN);

    user.isOnline = true;
    user.lastLoginAt = new Date();
    await user.save();

    const res = {
      accessToken,
      refreshToken,
      user: {
        _id: user._id,
        userName: user.userName,
        email: user.email,
        role: user.role,
        plan: user.plan,
        avatar: user.avatar,
        isOnline: true,
      },
    }

    return res;

  } catch (error) {
    throw new ApiError(400, error || "Đăng nhập Google thất bại!");
  }
};

const forgotPasswordService = async (email) => {

  try {

    const user = await userModel.findOne({ email, provider: 'LOCAL' });
    if (!user) throw new ApiError(404, 'Người dùng không tồn tại');
    const isTokenInRedis = await redis.get(`forgot_password:${user._id}`);
    if (isTokenInRedis) throw new ApiError(400, 'Đã gửi email quên mật khẩu, vui lòng chờ!');
    const payload = {
      userId: user._id,
      email: user.email,
    };
    const token = encodedJWT(payload, "forgot_password");
    await redis.set(`forgot_password:${user._id}`, token, "EX", 5 * 60);
    try {
      const info = await mailer.sendMail({
      from: `"${env.MAIL_FROM_NAME}" <${env.MAIL_USERNAME}>`,
      to: user.email,
      subject: "Đặt lại mật khẩu Rentify",
      text:`
          Xin chào ${user.userName},
          Bạn vừa yêu cầu đặt lại mật khẩu tài khoản Rentify.

          Vui lòng truy cập liên kết bên dưới để đặt lại mật khẩu:

          ${env.CORS_ORIGIN}/reset-password/${token}

          Lưu ý: liên kết có hiệu lực trong vòng 5 phút.

          Nếu bạn không thực hiện yêu cầu này, vui lòng bỏ qua email.

          Trân trọng,
          Rentify
        `,
      });

      return info;
    } catch (error) {
      // nếu gửi thất bại thì xóa key redis
      // để người dùng gửi lại ngay, không phải chờ 5p
      await redis.del(`forgot_password:${user._id}`);
      throw error;
    }
    
  } catch (error) {
    throw new ApiError(400, error || "Gửi email đặt lại mật khẩu thất bại!");
  }
}

const verificationForgotPasswordService = async (token = '') => {
  
  try {
    if (!token) throw new ApiError(400, 'Token không hợp lệ');
    const decoded = decodedJWT(token, 'forgot_password');
    const user = await userModel.findOne({ _id: decoded.userId, provider: 'LOCAL' });
    if (!user) throw new ApiError(400, 'Người dùng không tồn tại');
    const isTokenInRedis = await redis.get(`forgot_password:${user._id}`);
    if (!isTokenInRedis) throw new ApiError(400, 'Token không tồn tại hoặc đã hết hạn');

    if (isTokenInRedis !== token) {
      throw new ApiError(400, 'Token không hợp lệ');
    }
    return {
      userId: user._id,
      email: user.email,
    };
  } catch (error) {
    throw new ApiError(400, error || 'Đã xảy ra lỗi trong quá trình xác thực!');

  }
}

const changePasswordService = async (email = '', oldPassword = '', newPassword = '') => {

  try {
    
    const isUser = await userModel.findOne({ email, provider: 'LOCAL' });
    if (!isUser || !isUser.password) throw new ApiError(400, 'Người dùng không tồn tại');
    const isPassword = await bcrypt.compare(oldPassword, isUser.password);

    if (!isPassword) {
      throw new ApiError(400, 'Mật khẩu cũ không chính xác');
    }

    const isSamePassword = await bcrypt.compare(newPassword, isUser.password);

    if (isSamePassword) {
      throw new ApiError(400, 'Mật khẩu mới không được trùng với mật khẩu cũ!');
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    isUser.password = hashedPassword;
    await isUser.save();
    // vô hiệu hóa refreshToken cũ sau khi người dùng thay đổi mật khẩu
    await redis.del(`refresh:${isUser._id}`);
    return {
      _id: isUser._id,
      userName: isUser.userName,
      email: isUser.email,
    };


  } catch (error) {
    throw new ApiError(400, error || 'Đã xảy ra lỗi trong quá trình đổi mật khẩu!');
  }
}

const resetPasswordService = async (token = '', newPassword = '') => {

  try {

    if (!token) throw new ApiError(400, 'Token không hợp lệ');

    const decoded = decodedJWT(token, 'forgot_password');
    const user = await userModel.findById(decoded.userId);

    if (!user || user.provider !== 'LOCAL') {
      throw new ApiError(400, 'Người dùng không tồn tại');
    }

    const storedToken = await redis.get(`forgot_password:${user._id}`);

    if (!storedToken || storedToken !== token) {
      throw new ApiError(400, 'Token không hợp lệ hoặc đã hết hạn');
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    user.password = hashedPassword;
    await user.save();

    await redis.del(`forgot_password:${user._id}`);
    await redis.del(`refresh:${user._id}`);

    return {
      _id: user._id,
      userName: user.userName,
      email: user.email,
    };

  } catch (error) {
    if (error instanceof ApiError) throw error;

    throw new ApiError(400, 'Đặt lại mật khẩu thất bại!');
  }
};

export {
  loginService,
  registerService,
  logoutService,
  refreshTokenService,
  authUserService,
  oAuthGoogleService,
  forgotPasswordService,
  verificationForgotPasswordService,
  changePasswordService,
  resetPasswordService,
}
//