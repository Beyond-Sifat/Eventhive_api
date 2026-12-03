
import { Router } from "express";
import { eventController } from "./event.controller";
import {
    authMiddleware,
    authorizeRole
} from "../../middleware/auth.middleware";

const router = Router();

// Public routes
router.get("/", eventController.getAllEvents);
router.get("/:id", eventController.getSingleEvent);

// Organizer-only routes
router.post(
    "/",
    authMiddleware,
    authorizeRole("organizer"),
    eventController.createEvent
);

router.patch(
    "/:id",
    authMiddleware,
    authorizeRole("organizer"),
    eventController.updateEvent
);

router.delete(
    "/:id",
    authMiddleware,
    authorizeRole("organizer"),
    eventController.deleteEvent
);

export const eventRouter = router;
