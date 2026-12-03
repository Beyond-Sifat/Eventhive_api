
import { Request, Response } from "express";
import { eventService } from "./event.service";
const createEvent = async (req: Request, res: Response) => {
    try {
        const result = await eventService.createEventInDB(req.body, req.user!.id);
        res.status(201).json({
            success: true,
            message: "Event created successfully",
            data: result
        });

    } catch (error: any) {
        res.status(500).json({
            success: false,
            message: error?.message || "Internal server error"
        })
    }
}


const getAllEvents = async (req: Request, res: Response) => {
    try {
        const search = typeof req.query.search === "string"
            ? req.query.search
            : undefined;

        const result = await eventService.getAllEvents(search);

        res.status(200).json({
            success: true,
            message: "Events retrieved successfully",
            data: result
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            message: error.message || "Internal server error"
        });
    }
};


const getSingleEvent = async (req: Request, res: Response) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid event ID"
            });
        }

        const result = await eventService.getSingleEvent(id);

        res.status(200).json({
            success: true,
            message: "Event retrieved successfully",
            data: result
        });
    } catch (error: any) {
        res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || "Internal server error"
        });
    }
};


const updateEvent = async (req: Request, res: Response) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid event ID"
            });
        }

        const result = await eventService.updateEvent(
            id,
            req.user!.id,
            req.body
        );

        res.status(200).json({
            success: true,
            message: "Event updated successfully",
            data: result
        });
    } catch (error: any) {
        res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || "Internal server error"
        });
    }
};


const deleteEvent = async (req: Request, res: Response) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid event ID"
            });
        }

        await eventService.deleteEvent(id, req.user!.id);

        res.status(200).json({
            success: true,
            message: "Event deleted successfully",
            data: null
        });
    } catch (error: any) {
        res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || "Internal server error"
        });
    }
};
export const eventController = {
    createEvent,
    getAllEvents,
    getSingleEvent,
    updateEvent,
    deleteEvent
};
