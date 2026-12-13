import { Router } from "express";
import { myAttendance } from "../controllers/attendance.controller";
import { studentrole } from "../middleware/role.middleware";
import {authenticate} from "../middleware/auth.middleware";

const router = Router();

router.get("/class/:id/my-attendance",authenticate,studentrole, myAttendance);

export default router;