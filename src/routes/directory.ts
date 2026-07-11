import { Router } from "express";
import * as controller from "../controllers/directory";

const router = Router();

router.get("/new", controller.newGet);
router.post("/new", controller.formValidator, controller.newPost);
router.get("/:id/edit", controller.idValidator, controller.editGet);
router.post(
	"/:id/edit",
	controller.idValidator,
	controller.formValidator,
	controller.editPost,
);

export default router;
