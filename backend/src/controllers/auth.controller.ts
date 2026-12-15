import { Request, Response } from "express";
import { signupSchema, loginSchema } from "../schemas/auth.schema";
import { User } from "../config/db";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";


export const signup = async(req: Request, res: Response) => {
    const parsed = signupSchema.safeParse(req.body);
    if(!parsed.success){
        console.log(parsed.error.issues);
        return res.status(400).json({
            "success": false,
            "error": "Invalid request schema",
        });
    }

    const {name, email, password, role} = parsed.data;

    const existingUser = await User.findOne({ email });

    if(existingUser){
        return res.status(400).json({
            "success": false,
            "error": "Email already exists"
        });
    } 

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({
        name,
        email,
        password: hashed,
        role
    });

    return res.status(201).json({
        "success": true,
        "data": {
            "_id": user._id,
            "name": user.name,
            "email": user.email,
            "role": user.role
        }
    });
}

export const login = async(req: Request, res: Response) => {
    const parsedData = loginSchema.safeParse(req.body);
    if(!parsedData.success){
        return res.status(400).json({
            "success": false,
            "error": "Invalid request schema",
        });
    }

    const { email, password } = parsedData.data;
    const user = await User.findOne({ email });

    if(!user){
        return res.status(400).json({
            "success": false,
            "error": "Invalid email or password"
        })
    }

    const isPasswordValid = await bcrypt.compare(
        password,
        user.password
    );

    if (!isPasswordValid) {
        return res.status(400).json({
            success: false,
            error: "Invalid email or password"
        });
    }

    const token = jwt.sign(
        { 
            userId: user._id.toString(), 
            role: user.role
        }, process.env.JWT_SECRET!,
        {
            expiresIn: "7d",
        }
    );

    return res.status(200).json({
        "success": true,
        "data": {
            "token": token
        }
    })
}

export const me = async(req: Request, res: Response) => {
    const userId = req.userId;

    const user = await User.findById(userId).select("_id name email role");

    if(!user) {
        return res.status(404).json({
            "success": false,
            "error": "User not found"
        });
    }

    return res.status(200).json({
        "success": true,
        data: user
    })
}