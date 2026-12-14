import express from "express";
import {
  adminGetReviewsController,
  adminGetReviewDetailController,
  adminDeleteReviewController,
} from "../../../controllers/admin/adminReviewController.js";

import authMiddleware from "../../../middlewares/authMiddleware.js";
import adminMiddleware from "../../../middlewares/adminMiddleware.js";

const adminReviewRouter = express.Router();

adminReviewRouter.use(authMiddleware, adminMiddleware);

adminReviewRouter.route("/")
  .get(adminGetReviewsController);

adminReviewRouter.route("/:id")
  .get(adminGetReviewDetailController)
  .delete(adminDeleteReviewController);

export default adminReviewRouter;
