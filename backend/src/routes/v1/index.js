import express from "express";
import authRouter from "./authRouter.js";
import categoryRouter from "./categoryRouter.js";
import roomRouter from "./roomRouter.js";
import bookingRouter from "./bookingRouter.js";
import chatRouter from "./chatRouter.js";
import messageRouter from "./messageRouter.js";
import notificationRouter from "./notificationRouter.js";
import favoriteRouter from "./favoriteRouter.js";
import reviewRouter from "./reviewRouter.js";
import reportRouter from "./reportRouter.js";
import userRouter from "./userRouter.js";
import adminCategoryRouter from "./admin/adminCategoryRouter.js";
import adminDashboardRouter from "./admin/adminDashboardRouter.js";
import adminReportRouter from "./admin/adminReportRouter.js";
import adminReviewRouter from "./admin/adminReviewRouter.js";
import adminRoomRouter from "./admin/adminRoomRouter.js";
import adminUserRouter from "./admin/adminUserRouter.js";

const router = express.Router();

router.use("/auth", authRouter);
router.use("/categories", categoryRouter);
router.use("/rooms", roomRouter);
router.use("/bookings", bookingRouter);
router.use("/chats", chatRouter);
router.use("/messages", messageRouter);
router.use("/notifications", notificationRouter);
router.use("/favorite", favoriteRouter);
router.use("/reviews", reviewRouter);
router.use("/report", reportRouter);
router.use("/user", userRouter);

// admin
router.use("/admin/dashboard", adminDashboardRouter);
router.use("/admin/users", adminUserRouter);
router.use("/admin/rooms", adminRoomRouter);
router.use("/admin/categories", adminCategoryRouter);
router.use("/admin/reports", adminReportRouter);
router.use("/admin/reviews", adminReviewRouter);

const APIs_V1 = router;
export default APIs_V1;
//