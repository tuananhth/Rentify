import express from "express";
import {
  loginValidation,
  registerValidation,
  forgotPasswordValidation,
  resetPasswordValidation,
  changePasswordValidation,
} from "../../validations/authValidation.js";
import {
  authUserController,
  loginController,
  logoutController,
  refreshTokenController,
  registerController,
  oAuthGoogleController,
  forgotPasswordController,
  verificationForgotPasswordController,
  changePasswordController,
  resetPasswordController,
} from "../../controllers/auth/authController.js";
import authMiddleware from "../../middlewares/authMiddleware.js";
import guestMiddleware from "../../middlewares/guestMiddleware.js";

const authRouter = express.Router();

authRouter.route("/login")
  .post(guestMiddleware, loginValidation, loginController);

authRouter.route("/register")
  .post(guestMiddleware, registerValidation, registerController);

authRouter.route("/google")
  .post(guestMiddleware, oAuthGoogleController);

authRouter.route("/logout")
  .post(authMiddleware, logoutController);

authRouter.route("/refreshtoken")
  .post(refreshTokenController);

authRouter.route("/me")
  .get(authMiddleware, authUserController);

authRouter.route("/forgot-password")
  .post(guestMiddleware, forgotPasswordValidation, forgotPasswordController);

authRouter.route("/forgot-password/:token")
  .post(guestMiddleware, verificationForgotPasswordController);

authRouter.route("/change-password")
  .patch(authMiddleware, changePasswordValidation, changePasswordController);

authRouter.route("/reset-password")
  .patch(guestMiddleware, resetPasswordValidation, resetPasswordController);

export default authRouter;
//