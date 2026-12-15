import {Request , Response } from "express";
import { Attendance, Class } from "../config/db";
import { startAttendanceSchema } from "../schemas/class.schema";
import { AttendanceSession, setActiveSession, getActiveSession } from "../state/attendance.state";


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

export const startAttendance = async(req:Request, res: Response) => {
    const parsedData = startAttendanceSchema.safeParse(req.body);

    if (!parsedData.success) {
        return res.status(400).json({
            success: false,
            error: "Invalid request schema"
        });
    }

    const { classId } = parsedData.data;
    const userId = req.userId;

    const existingClass = await Class.findById(classId);

    if(!existingClass){
        return res.status(404).json({
            success: false,
            error: "Class not found"
        });
    }

    if(existingClass.teacherId.toString() !== userId){
        return res.status(403).json({
            success: false,
            error: "Forbidden, not class teacher"
        });
    }
    
    const existingAttendance = await Attendance.findOne({
        classId
    });

    if (existingAttendance) {
        return res.status(409).json({
            success: false,
            error: "Attendance already completed for this class"
        });
    }

    const activeSession = getActiveSession();

    if(activeSession?.isFinalizing) {
        return res.status(409).json({
            success: false,
            error: "Attendance finalization in progress"
        })
    }

    const session: AttendanceSession = {
        classId,
        teacherId: existingClass.teacherId.toString(),
        studentIds: existingClass.studentIds.map(id => id.toString()),
        startedAt: new Date().toISOString(),
        attendance: {},
        isFinalizing: false
    };

    setActiveSession(session);

    return res.status(200).json({
        success: true,
        data: {
            classId: session.classId,
            startedAt: session.startedAt
        }
    });
}