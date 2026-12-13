import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware";
import { teacherrole } from "../middleware/role.middleware";
import { getAllStudents } from "../controllers/class.controller";

const router = Router();

router.get("/", authenticate, teacherrole, getAllStudents);

export default router;