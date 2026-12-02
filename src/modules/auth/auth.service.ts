
import bcrypt from "bcryptjs";
import { pool } from "../../config/db";


interface CreateUserPayload {
    name: string;
    email: string;
    password: string;
    role?: "attendee" | "organizer";
}

const createUserInDB = async (payload: CreateUserPayload) => {
    const { name, email, password } = payload;
    const role = payload.role || "attendee";
    const hashedPassword = await bcrypt.hash(password, 10)

    if (!name || !email || !password) {
        throw Object.assign(new Error("Name, email and password are required"), {
            statusCode: 400
        });
    }

    if (!["attendee", "organizer"].includes(role)) {
        throw Object.assign(new Error("Invalid user role"), {
            statusCode: 400
        });
    }

    // Basic email validation
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        throw Object.assign(new Error("Invalid email address"), {
            statusCode: 400
        });
    }
    try {
        const result = await pool.query(`
            INSERT INTO users(name,email,password,role) VALUES($1,$2,$3,$4)
            RETURNING id , name,email,role,created_at,updated_at
            `, [name, email, hashedPassword, role]);
        return result.rows[0];

    } catch (error: any) {
        if (error.code === "23505") {
            throw Object.assign(new Error("Email already exists"), {
                statusCode: 409
            });
        }

        throw error;
    }
}

export const authService = {
    createUserInDB
}