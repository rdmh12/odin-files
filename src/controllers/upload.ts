import type { Request, Response } from "express";
import { matchedData, query } from "express-validator";
import multer from "multer";
import constants from "../constants";

export function get(req: Request, res: Response) {
	const query = matchedData(req);

	res.render("index", {
		content: "upload/form",
		action: req.baseUrl,
		directoryName: query.d,
	});
}

export async function post(req: Request, res: Response) {
	const file = req.file!;
	const directoryName = req.body.directoryName;

	if (directoryName) {
		const userId = req.user!.id;

		const directory = await req.prisma.directory.findUnique({
			where: { name_userId: { userId, name: directoryName } },
		});

		if (!directory) {
			return res.status(400).render("index", {
				content: "upload/form",
				action: req.baseUrl,
				directoryName,
				error: "Invalid directory name",
			});
		}

		await req.prisma.file.create({
			data: {
				name: file.originalname,
				storageName: file.filename,
				size: file.size,
				userId: req.user!.id,
				directoryId: directory.id,
			},
		});

		return res.redirect(`/d/${directoryName}`);
	}

	await req.prisma.file.create({
		data: {
			name: file.originalname,
			storageName: file.filename,
			size: file.size,
			userId: req.user!.id,
		},
	});

	res.redirect("/d/");
}

export const middleware = multer({ dest: constants.fileStoragePath }).single(
	"file",
);

export const queryValidator = [query("d").optional()];
