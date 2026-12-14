import express from "express";
import {
  adminGetUsersController,
  adminGetUserDetailController,
  adminDeleteUserController,
} from "../../../controllers/admin/adminUserController.js";
import authMiddleware from "../../../middlewares/authMiddleware.js";
import adminMiddleware from "../../../middlewares/adminMiddleware.js";

const adminUserRouter = express.Router();

adminUserRouter.route("/")
  .get(authMiddleware, adminMiddleware, adminGetUsersController);

adminUserRouter.route("/:userId")
  .get(authMiddleware, adminMiddleware, adminGetUserDetailController)
  .delete(authMiddleware, adminMiddleware, adminDeleteUserController);

export default adminUserRouter;