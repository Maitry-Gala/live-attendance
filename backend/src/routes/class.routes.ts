import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware";
import { teacherrole } from "../middleware/role.middleware";
import { createClass,addStudent, getClass, getAllStudents } from "../controllers/class.controller";

const router = Router();

router.post("/",authenticate,teacherrole,createClass);
router.post("/:id/add-student",authenticate,teacherrole,addStudent);
router.get("/:id",authenticate,getClass);

export default router;
