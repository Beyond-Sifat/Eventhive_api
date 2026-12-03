import { Request ,Response } from "express";
import { eventService } from "./event.service";

const createEvent = async(req:Request,res:Response)=>{
    try{
        const result = await eventService.createEventInDB(req.body);
        res.status(201).json({
            success: true,
            message: "Event created successfully",
            data: result
        });

    }catch(error:any){
res.status(500).json({
            success: false,
            message: error?.message || "Internal server error"
        })
    }
}

export const eventController = {
    createEvent
};
