import express from "express";
import {
  adminGetRoomsController,
  adminGetRoomDetailController,
  adminUpdateRoomController,
  adminUpdateRoomStatusController,
  adminDeleteRoomController,
} from "../../../controllers/admin/adminRoomController.js";
import authMiddleware from "../../../middlewares/authMiddleware.js";
import adminMiddleware from "../../../middlewares/adminMiddleware.js";

const adminRoomRouter = express.Router();

adminRoomRouter.route("/")
  .get(authMiddleware, adminMiddleware, adminGetRoomsController);

adminRoomRouter.route("/:roomId")
  .get(authMiddleware, adminMiddleware, adminGetRoomDetailController)
  .patch(authMiddleware, adminMiddleware, adminUpdateRoomController)
  .delete(authMiddleware, adminMiddleware, adminDeleteRoomController);

adminRoomRouter.route("/:roomId/status")
  .patch(authMiddleware, adminMiddleware, adminUpdateRoomStatusController);

export default adminRoomRouter;