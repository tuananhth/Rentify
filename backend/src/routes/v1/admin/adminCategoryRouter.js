import express from "express";
import {
  adminCreateCategoryController,
  adminGetCategoriesController,
  adminUpdateCategoryController,
  adminDeleteCategoryController,
} from "../../../controllers/admin/adminCategoryController.js";
import authMiddleware from "../../../middlewares/authMiddleware.js";
import adminMiddleware from "../../../middlewares/adminMiddleware.js";

const adminCategoryRouter = express.Router();

adminCategoryRouter.route("/")
  .get(authMiddleware, adminMiddleware, adminGetCategoriesController)
  .post(authMiddleware, adminMiddleware, adminCreateCategoryController);

adminCategoryRouter.route("/:id")
  .patch(authMiddleware, adminMiddleware, adminUpdateCategoryController)
  .delete(authMiddleware, adminMiddleware, adminDeleteCategoryController);

export default adminCategoryRouter;