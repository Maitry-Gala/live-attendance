import { Router } from "express";
import { myAttendance, startAttendance } from "../controllers/attendance.controller";
import { studentrole } from "../middleware/role.middleware";
import { teacherrole } from "../middleware/role.middleware";
import {authenticate} from "../middleware/auth.middleware";

const router = Router();

router.get("/class/:id/my-attendance",authenticate,studentrole, myAttendance);
router.post("/attendance/start", authenticate, teacherrole, startAttendance);


export default router;