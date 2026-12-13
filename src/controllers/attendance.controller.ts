import {Request , Response } from "express";
import { Attendance, Class } from "../config/db";


export const myAttendance = async(req:Request, res: Response) => {
    const { id: classId } = req.params;
    const userId = req.userId;

    if (typeof classId !== "string") {
        return res.status(400).json({
            success: false,
            error: "Invalid request schema"
        });
    }

    if (!userId) {
        return res.status(401).json({
            success: false,
            error: "Unauthorized, token missing or invalid"
        });
    }

    const existingClass = await Class.findById( classId );

    if(!existingClass){
        return res.status(404).json({
            "success": false,
            "error": "Class not found"
        });
    }

    const isEnrolled = existingClass.studentIds.some(
        id => id.toString() === userId
    )

    if (!isEnrolled) {
        return res.status(403).json({
            success: false,
            error: "Forbidden, not enrolled in class"
        });
    }

    const attendance = await Attendance.findOne({
        classId, 
        studentId: userId
    }).select("status");

    return res.status(200).json({
        "success": true,
        "data" : {
            "classId" : classId,
            "status" : attendance?.status ?? null
        }
    });
}