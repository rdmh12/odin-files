import type { Request, Response } from "express";
import prisma from "../prisma";

export function get(_req: Request, res: Response) {
	return res.render("index", {
		content: "upload",
	});
}

export async function post(req: Request, res: Response) {
	const file = req.file!;
	const user = req.user!;

	await prisma.file.create({
		data: {
			name: file.originalname,
			storagePath: file.filename,
			size: file.size,
			user: {
				connect: { id: user.id },
			},
		},
	});

	res.redirect("/files");
}
