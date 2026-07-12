import { Router } from "express";
import * as controller from "../controllers/file";

const router = Router();

router.get("/{:id}/download", controller.idValidator, controller.download);

export default router;
