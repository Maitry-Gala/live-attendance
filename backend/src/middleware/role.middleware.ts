import { Request, Response, NextFunction } from "express";

export const teacherrole = (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    if (req.role !== "teacher") {
        return res.status(403).json({
            success: false,
            error: "Forbidden, teacher access required"
        });
    }

    next();
};

export const studentrole = (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    if (req.role !== "student") {  
        return res.status(403).json({
            success: false,
            error: "Forbidden, student access required"
        });
    }

    next();
}