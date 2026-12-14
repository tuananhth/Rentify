import express from "express";
import {
  adminGetReportsController,
  adminUpdateReportStatusController,
} from "../../../controllers/admin/adminReportController.js";
import authMiddleware from "../../../middlewares/authMiddleware.js";
import adminMiddleware from "../../../middlewares/adminMiddleware.js";
import {
  reportIdValidation,
  updateReportStatusValidation,
} from "../../../validations/reportValidation.js";

const adminReportRouter = express.Router();

adminReportRouter.route("/")
  .get(authMiddleware, adminMiddleware, adminGetReportsController);

adminReportRouter.route("/:reportId/status")
  .patch(authMiddleware,adminMiddleware,reportIdValidation,updateReportStatusValidation,adminUpdateReportStatusController);

export default adminReportRouter;