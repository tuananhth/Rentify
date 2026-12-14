import express from "express";
import authMiddleware from "../../../middlewares/authMiddleware.js";
import adminMiddleware from "../../../middlewares/adminMiddleware.js";
import { adminDashBoardController } from "../../../controllers/admin/adminDashboardController.js";

const adminDashboardRouter = express.Router();

adminDashboardRouter.route("/")
  .get(authMiddleware, adminMiddleware, adminDashBoardController);

export default adminDashboardRouter;
//