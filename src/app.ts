import express, { Application, Request, Response } from "express";
import cors from "cors"
import { authRouter } from "./modules/auth/auth.router";
import { eventRouter } from "./modules/event/event.route";
import { bookingRouter } from "./modules/booking/booking.router";

const app:Application = express();

app.use(express.json());
app.use(cors())
app.use(express.urlencoded({ extended: true }));


app.use("/api/v1/auth",authRouter);
app.use("/api/v1/events",eventRouter);
app.use("/api/v1/bookings", bookingRouter);


app.get("/", (req:Request,res:Response)=>{
    res.status(200).json({
        success:true,
        message:"This is root",
        app:"Event management"
    })
})

export default app