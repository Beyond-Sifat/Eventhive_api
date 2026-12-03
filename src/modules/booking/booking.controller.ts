
import { Request, Response } from "express";
import { bookingService } from "./booking.service";

// POST /api/v1/bookings
const createBooking = async (req: Request, res: Response) => {
    try {
        const result = await bookingService.createBooking(
            req.body,
            req.user!.id
        );

        res.status(201).json({
            success: true,
            message: "Tickets booked successfully",
            data: result
        });

    } catch (error: any) {
        res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || "Internal server error"
        });
    }
};


// GET /api/v1/bookings
const getUserBookings = async (req: Request, res: Response) => {
    try {
        const result = await bookingService.getUserBookings(
            req.user!.id
        );

        res.status(200).json({
            success: true,
            message: "Bookings retrieved successfully",
            data: result
        });

    } catch (error: any) {
        res.status(500).json({
            success: false,
            message: error.message || "Internal server error"
        });
    }
};


// PATCH /api/v1/bookings/:id/cancel
const cancelBooking = async (req: Request, res: Response) => {
    try {
        const bookingId = Number(req.params.id);

        if (!Number.isInteger(bookingId) || bookingId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid booking ID"
            });
        }

        const result = await bookingService.cancelBooking(
            bookingId,
            req.user!.id
        );

        res.status(200).json({
            success: true,
            message: "Booking cancelled successfully",
            data: result
        });

    } catch (error: any) {
        res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || "Internal server error"
        });
    }
};


export const bookingController = {
    createBooking,
    getUserBookings,
    cancelBooking
};
