
import bcrypt from "bcryptjs";
import { pool } from "../../config/db";
import config from "../../config";
import jwt, { SignOptions } from "jsonwebtoken";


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


const loginUser = async (payload: {
    email: string;
    password: string;
}) => {
    const { email, password } = payload;

    if (!email || !password) {
        throw Object.assign(new Error("Email and password are required"), {
            statusCode: 400
        });
    }

    const result = await pool.query(`
        SELECT id,name,email,password,role FROM users WHERE email=$1
    `, [email.toLowerCase()]
    );

    const user = result.rows[0];

    if (!user) {
        throw Object.assign(new Error("Invalid email or password"), {
            statusCode: 401
        });
    }

    const isPasswordMatched = await bcrypt.compare(password,user.password);

    if(!isPasswordMatched){
        throw Object.assign(new Error("Invalid email or password"), {
            statusCode: 401
        });
    }


    // Check JWT secret
    if (!config.jwt_secret) {
        throw new Error("JWT_SECRET is not configured");
    }

    // Generate JWT
    const jwtPayload = {
        id: user.rows[0].id,
        role: user.rows[0].role
    };

    const token = jwt.sign(
        jwtPayload, config.jwt_secret,
        {
            expiresIn: config.jwt_expires_in as SignOptions["expiresIn"]
        }
    );

    // Return token and safe user information
    return {
        token,
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role
        }
    };
};


export const authService = {
    createUserInDB,
    loginUser
}