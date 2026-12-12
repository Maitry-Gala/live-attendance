import { Request, Response } from "express";
import { Class } from "../config/db";
import { createClassSchema } from "../schemas/class.schema";

export const createClass = async (req: Request, res: Response) => {
    const parsedData = createClassSchema.safeParse(req.body);

    if (!parsedData.success) {
        return res.status(400).json({
            success: false,
            error: "Invalid request schema"
        });
    }

    const { className } = parsedData.data;
    const userId = req.userId;

    if (!userId) {
        return res.status(401).json({
            success: false,
            error: "Unauthorized, token missing or invalid"
        });
    }

    const newClass = await Class.create({
        className,
        teacherId: userId
    });

    return res.status(201).json({
        success: true,
        data: {
            _id: newClass._id,
            className: newClass.className,
            teacherId: newClass.teacherId,
            studentIds: newClass.studentIds
        }
    });
};