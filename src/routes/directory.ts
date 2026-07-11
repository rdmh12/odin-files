import { Router } from "express";
import * as controller from "../controllers/directory";

const router = Router();

router.get("/new", controller.newGet);
router.post("/new", controller.formValidator, controller.newPost);

export default router;
