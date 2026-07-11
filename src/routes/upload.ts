import { Router } from "express";
import * as controller from "../controllers/upload";

const router = Router();

router.get("/", controller.queryValidator, controller.get);
router.post("/", controller.middleware, controller.post);

export default router;
