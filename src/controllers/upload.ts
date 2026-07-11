import type { Request, Response } from "express";
import multer from "multer";
import constants from "../constants";

export function get(req: Request, res: Response) {
	res.render("index", {
		content: "upload/form",
		action: req.baseUrl,
	});
}

export async function post(req: Request, res: Response) {
	const file = req.file!;

	await req.prisma.file.create({
		data: {
			name: file.originalname,
			storageName: file.filename,
			size: file.size,
			userId: req.user!.id,
		},
	});

	res.redirect("/");
}

export const middleware = multer({ dest: constants.fileStoragePath }).single(
	"file",
);
