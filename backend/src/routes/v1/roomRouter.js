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
import hostMiddleware from "../../middlewares/hostMiddleware.js";
import uploadImage from "../../middlewares/uploadImageMiddleware.js";
import { createRoomValidation, updateRoomValidation } from "../../validations/roomValidation.js";

const roomRouter = express.Router();

roomRouter.get("/host/me", authMiddleware, hostMiddleware, getMyRoomsController);

roomRouter.route("/")
  .get(getRoomController)
  .post(
    authMiddleware,
    hostMiddleware,
    uploadImage.array("images", 8),
    createRoomValidation,
    createRoomController
  );

roomRouter.route("/:id")
  .get(getRoomByIdController)
  .put(
    authMiddleware,
    hostMiddleware,
    uploadImage.array("images", 8),
    updateRoomValidation,
    updateRoomController
  )
  .delete(authMiddleware, hostMiddleware, deleteRoomController);

export default roomRouter;