import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware";
import { teacherrole } from "../middleware/role.middleware";
import { createClass } from "../controllers/class.controller";

const router = Router();

router.post("/class",authenticate,teacherrole,createClass);

export default router;

