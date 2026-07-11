import { Router } from "express";
import * as controller from "../controllers/browser";

const router = Router();

router.get("/{:name}", controller.get);

export default router;
