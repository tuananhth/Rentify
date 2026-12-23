import express from "express";
import {
  getRoomController,
  getMyRoomsController,
  getRoomByIdController,
  createRoomController,
  updateRoomController,
  deleteRoomController,
} from "../../controllers/roomController.js";

import authMiddleware from "../../middlewares/authMiddleware.js";
import landlordMiddleware from "../../middlewares/landlordMiddleware.js";
import uploadImage from "../../middlewares/uploadImageMiddleware.js";
import { createRoomValidation, updateRoomValidation } from "../../validations/roomValidation.js";

const roomRouter = express.Router();

roomRouter.get("/landlord/me", authMiddleware, landlordMiddleware, getMyRoomsController);

roomRouter.route("/")
  .get(getRoomController)
  .post(
    authMiddleware,
    landlordMiddleware,
    uploadImage.array("images", 8),
    createRoomValidation,
    createRoomController
  );

roomRouter.route("/:id")
  .get(getRoomByIdController)
  .put(
    authMiddleware,
    landlordMiddleware,
    uploadImage.array("images", 8),
    updateRoomValidation,
    updateRoomController
  )
  .delete(authMiddleware, landlordMiddleware, deleteRoomController);

export default roomRouter;