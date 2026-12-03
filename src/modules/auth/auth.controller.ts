import { Request, Response } from "express";
import { authService } from "./auth.service";

const createUser = async (req: Request, res: Response) => {
    try {
        const result = await authService.createUserInDB(req.body)
        res.status(201).json({
            success: true,
            message: "User created!!",
            data: result
        })
    } catch (error: any) {
        res.status(500).json({
            success: false,
            message: error?.message || "Internal server error"
        })
    }
}

const loginUser = async (req: Request, res: Response) => {
    try {
        const result = await authService.loginUser(req.body);

        res.status(200).json({
            success: true,
            message: "Login successful",
            data: result
        });

    } catch (error: any) {
        res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || "Internal server error"
        });
    }
};

export const authController = {
    createUser,
    loginUser
}