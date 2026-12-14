import { Request, Response } from "express";
import { Class, User } from "../config/db";
import { addStudentSchema, createClassSchema } from "../schemas/class.schema";
import { getActiveSession } from "../state/attendance.state";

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

export const addStudent = async (req: Request, res: Response) => {
    const {id: classId} = req.params;
    const parsedData = addStudentSchema.safeParse(req.body);

    if (typeof classId !== "string") {
        return res.status(400).json({
            success: false,
            error: "Invalid request schema"
        });
    }

    if(!parsedData.success){
        return res.status(400).json({
          "success": false,
          "error": "Invalid request schema",
        });
    }

    const { studentId } = parsedData.data;

    const existingClass = await Class.findById( classId );

    if (!existingClass) {
        return res.status(404).json({
            success: false,
            error: "Class not found"
        });
    }

    if( existingClass.teacherId.toString() !== req.userId) {
        return res.status(403).json({
            success: false,
            error: "Forbidden, not class teacher"
        });
    }

    const student = await User.findOne({
        _id: studentId,
        role: "student"
    });

    if(!student){
        return res.status(404).json({
            "success": false,
            "error": "Student not found"
        });
    }

    const updatedClass = await Class.findByIdAndUpdate(
        classId,
        {
            $addToSet: { studentIds: studentId }
        },
        { returnDocument: "after" }
    );

    if (!updatedClass) {
        return res.status(404).json({
            success: false,
            error: "Class not found"
        });
    }

    const session = getActiveSession();

    if(session && session.classId === classId) {
        if(!session.studentIds.includes(studentId)) {
            session.studentIds.push(studentId);
        }
    }

    return res.status(200).json({
        "success": true,
        "data": {
            "_id": updatedClass._id,
            "className": updatedClass.className,
            "teacherId": updatedClass.teacherId,
            "studentIds": updatedClass.studentIds
        }
    });
}


export const getClass = async(req: Request,res: Response) => {
    const { id: classId } = req.params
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

    const existingClass = await Class.findById(classId);

    if (!existingClass) {
        return res.status(404).json({
            success: false,
            error: "Class not found"
        });
    }

    const isTeacher = req.role === "teacher" && existingClass.teacherId.toString() === userId;

    const isEnrolledSudent = req.role === "student" && existingClass.studentIds.some(
        id => id.toString() === userId
    );

   if(!isTeacher && !isEnrolledSudent) {
    return res.status(403).json({
        success: false,
        error: "Forbidden, not class teacher or enrolled student"
    });
   }

    await existingClass.populate("studentIds", "name email");
    return res.status(200).json({
        "success": true,
        "data": {
            _id: existingClass._id,
            className: existingClass.className,
            teacherId : existingClass.teacherId,
            students: existingClass.studentIds
        }
    });
};

export const getAllStudents = async (req: Request, res: Response) => {
    const students = await User.find({ role : "student"}).select("name email");
    
    return res.status(200).json({
        "success": true,
        "data": students
    });
}