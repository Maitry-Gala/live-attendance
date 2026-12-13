import { z } from "zod";

export const createClassSchema =z.object({
    className: z.string({error: "Class name is required"}).trim().min(1,"Class name cannot br empty"),
});

export const addStudentSchema = z.object({
    studentId: z.string({error: "Student ID is required"}).trim().min(1," Student ID cannot be empty"),
})