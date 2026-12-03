
import { Router } from "express";
import { bookingController } from "./booking.controller";
import { authMiddleware } from "../../middleware/auth.middleware";

const router = Router();

router.post(
    "/",
    authMiddleware,
    bookingController.createBooking
);

router.get(
    "/",
    authMiddleware,
    bookingController.getUserBookings
);

router.patch(
    "/:id/cancel",
    authMiddleware,
    bookingController.cancelBooking
);

export const bookingRouter = router;
