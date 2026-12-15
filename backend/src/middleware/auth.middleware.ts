import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export interface AuthPayload extends Request {
    userId: string;
    role: "teacher" | "student";
}

export const authenticate = (req: Request, res: Response, next: NextFunction) => {
    const token = req.headers.authorization;

    if(!token){
        return res.status(401).json({
            "success": false,
            "error": "Unauthorized, token missing or invalid"
        });
    }

    try {
        const decoded = jwt.verify(token,process.env.JWT_SECRET!) as AuthPayload;
        req.userId = decoded.userId;
        req.role = decoded.role;
        next();
    } catch (e) {
        return res.status(401).json({
            "success": false,
            "error": "Unauthorized, token missing or invalid"
        })
    }
}