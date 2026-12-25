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

    const isUser = await userModel.findOne({ email });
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

    const user = await userModel.findOne({ email });
    if (!user) throw new ApiError(404, 'Người dùng không tồn tại');
    if (user.provider === 'GOOGLE' && !user.password) {
      throw new ApiError(400, 'Tài khoản này đăng nhập bằng Google, không thể đặt lại mật khẩu!');
    }
    const isTokenInRedis = await redis.get(`forgot_password:${user._id}`);
    if (isTokenInRedis) throw new ApiError(400, 'Đã gửi email quên mật khẩu, vui lòng kiểm tra hộp thư hoặc chờ 5 phút!');
    const payload = {
      userId: user._id,
      email: user.email,
    };
    const token = encodedJWT(payload, "forgot_password");
    const resetLink = `${env.CORS_ORIGIN}/reset-password/${token}`;
    await redis.set(`forgot_password:${user._id}`, token, "EX", 5 * 60);
    try {
      const info = await mailer.sendMail({
        from: `"${env.MAIL_FROM_NAME}" <${env.MAIL_USERNAME}>`,
        to: user.email,
        subject: "Đặt lại mật khẩu Rentify",
        text: `
Xin chào ${user.userName},
Bạn vừa yêu cầu đặt lại mật khẩu tài khoản Rentify.

Vui lòng truy cập liên kết bên dưới để đặt lại mật khẩu:

${resetLink}

Lưu ý: liên kết có hiệu lực trong vòng 5 phút.

Nếu bạn không thực hiện yêu cầu này, vui lòng bỏ qua email.

Trân trọng,
Rentify
        `.trim(),
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; color: #18181b; border: 1px solid #e4e4e7; border-radius: 16px;">
            <h2 style="margin: 0 0 12px; font-size: 20px; color: #09090b;">Đặt lại mật khẩu Rentify</h2>
            <p style="margin: 0 0 12px; font-size: 14px; line-height: 1.6;">Xin chào <strong>${user.userName}</strong>,</p>
            <p style="margin: 0 0 20px; font-size: 14px; line-height: 1.6;">Bạn vừa yêu cầu đặt lại mật khẩu cho tài khoản Rentify. Nhấn vào nút bên dưới để tiếp tục:</p>
            <p style="margin: 0 0 20px;">
              <a href="${resetLink}" style="display: inline-block; padding: 12px 24px; background-color: #0052cc; color: #ffffff; text-decoration: none; border-radius: 999px; font-weight: 600; font-size: 14px;">Đặt lại mật khẩu</a>
            </p>
            <p style="margin: 0 0 8px; font-size: 13px; color: #52525b;">Hoặc sao chép liên kết sau vào trình duyệt:</p>
            <p style="margin: 0 0 20px; font-size: 13px; word-break: break-all;"><a href="${resetLink}" style="color: #0052cc;">${resetLink}</a></p>
            <p style="margin: 0 0 8px; font-size: 13px; color: #71717a;">Lưu ý: liên kết có hiệu lực trong vòng <strong>5 phút</strong>.</p>
            <p style="margin: 0; font-size: 13px; color: #71717a;">Nếu bạn không thực hiện yêu cầu này, vui lòng bỏ qua email.</p>
          </div>
        `,
      });

      return { messageId: info.messageId };
    } catch (error) {
      // nếu gửi thất bại thì xóa key redis
      // để người dùng gửi lại ngay, không phải chờ 5p
      await redis.del(`forgot_password:${user._id}`);
      throw error;
    }
    
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(400, error?.message || "Gửi email đặt lại mật khẩu thất bại!");
  }
}

const verificationForgotPasswordService = async (token = '') => {
  
  try {
    if (!token) throw new ApiError(400, 'Token không hợp lệ');
    const decoded = decodedJWT(token, 'forgot_password');
    const user = await userModel.findById(decoded.userId);
    if (!user) throw new ApiError(400, 'Người dùng không tồn tại');
    const isTokenInRedis = await redis.get(`forgot_password:${user._id}`);
    if (!isTokenInRedis) throw new ApiError(400, 'Liên kết đặt lại mật khẩu đã hết hạn hoặc đã được sử dụng');

    if (isTokenInRedis !== token) {
      throw new ApiError(400, 'Liên kết đặt lại mật khẩu không hợp lệ');
    }
    return {
      userId: user._id,
      email: user.email,
    };
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (error.name === 'TokenExpiredError') {
      throw new ApiError(400, 'Liên kết đặt lại mật khẩu đã hết hạn!');
    }
    if (error.name === 'JsonWebTokenError') {
      throw new ApiError(400, 'Liên kết đặt lại mật khẩu không hợp lệ!');
    }
    throw new ApiError(400, error?.message || 'Đã xảy ra lỗi trong quá trình xác thực!');

  }
}

const changePasswordService = async (email = '', oldPassword = '', newPassword = '') => {

  try {
    
    const isUser = await userModel.findOne({ email });
    if (!isUser) throw new ApiError(400, 'Người dùng không tồn tại');
    if (!isUser.password) {
      throw new ApiError(400, 'Tài khoản đăng nhập bằng Google chưa có mật khẩu');
    }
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
    if (error instanceof ApiError) throw error;
    throw new ApiError(400, error?.message || 'Đã xảy ra lỗi trong quá trình đổi mật khẩu!');
  }
}

const resetPasswordService = async (token = '', newPassword = '') => {

  try {

    if (!token) throw new ApiError(400, 'Token không hợp lệ');

    const decoded = decodedJWT(token, 'forgot_password');
    const user = await userModel.findById(decoded.userId);

    if (!user) {
      throw new ApiError(400, 'Người dùng không tồn tại');
    }

    const storedToken = await redis.get(`forgot_password:${user._id}`);

    if (!storedToken || storedToken !== token) {
      throw new ApiError(400, 'Liên kết đặt lại mật khẩu không hợp lệ hoặc đã hết hạn');
    }

    if (user.password) {
      const isSamePassword = await bcrypt.compare(newPassword, user.password);
      if (isSamePassword) {
        throw new ApiError(400, 'Mật khẩu mới không được trùng với mật khẩu cũ!');
      }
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
    if (error.name === 'TokenExpiredError') {
      throw new ApiError(400, 'Liên kết đặt lại mật khẩu đã hết hạn!');
    }
    if (error.name === 'JsonWebTokenError') {
      throw new ApiError(400, 'Liên kết đặt lại mật khẩu không hợp lệ!');
    }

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