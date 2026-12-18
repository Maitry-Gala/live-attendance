import { Request, Response } from "express";
import { User } from "../config/db";

export const getAllTeachers = async (req: Request, res: Response) => {
    const teachers = await User.find({ role: "teacher" }).select("name email");

    return res.status(200).json({
        success: true,
        data: teachers
    });
};
