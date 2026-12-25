import express from "express";
import {
  createBookingController,
  getMyBookingsController,
  getBookingDetailController,
  cancelBookingController,
  getHostBookingsController,
  getHostBookingDetailController,
  confirmBookingController,
  rejectBookingController,
  completeBookingController,
} from "../../controllers/bookingController.js";

import authMiddleware from "../../middlewares/authMiddleware.js";
import hostMiddleware from "../../middlewares/hostMiddleware.js";
import {
  createBookingValidation,
  getBookingsValidation,
  bookingIdValidation,
} from "../../validations/bookingValidation.js";

const bookingRouter = express.Router();

bookingRouter.route("/")
  .post(authMiddleware, createBookingValidation, createBookingController);

bookingRouter.route("/me")
  .get(authMiddleware, getBookingsValidation, getMyBookingsController);

bookingRouter.route("/:id")
  .get(authMiddleware, bookingIdValidation, getBookingDetailController);

bookingRouter.route("/:id/cancel")
  .patch(authMiddleware, bookingIdValidation, cancelBookingController);

bookingRouter.route("/host/me")
  .get(authMiddleware, hostMiddleware, getBookingsValidation, getHostBookingsController);

bookingRouter.route("/host/:id")
  .get(authMiddleware, hostMiddleware, bookingIdValidation, getHostBookingDetailController);

bookingRouter.route("/host/:id/confirm")
  .patch(authMiddleware, hostMiddleware, bookingIdValidation, confirmBookingController);

bookingRouter.route("/host/:id/reject")
  .patch(authMiddleware, hostMiddleware, bookingIdValidation, rejectBookingController);

bookingRouter.route("/host/:id/complete")
  .patch(authMiddleware, hostMiddleware, bookingIdValidation, completeBookingController);

export default bookingRouter;