import type { Request, Response } from "express";
import { body, matchedData, validationResult } from "express-validator";

export function newGet(req: Request, res: Response) {
	res.render("index", {
		content: "directory/form",
		action: req.originalUrl,
		errors: {},
		directory: {
			name: "",
		},
	});
}

export async function newPost(req: Request, res: Response) {
	const result = validationResult(req);
	const directory = matchedData(req, { onlyValidData: false });

	if (!result.isEmpty()) {
		return res.status(400).render("index", {
			content: "directory/form",
			action: req.originalUrl,
			errors: result.mapped(),
			directory,
		});
	}

	const userId = req.user!.id;

	const existingDirectory = await req.prisma.directory.findUnique({
		where: { name_userId: { name: directory.name, userId } },
	});

	if (existingDirectory != null) {
		return res.status(400).render("index", {
			content: "directory/form",
			action: req.originalUrl,
			errors: { name: { msg: "Directory with this name already exists" } },
			directory,
		});
	}

	await req.prisma.directory.create({
		data: {
			name: directory.name,
			userId: req.user!.id,
		},
	});

	res.redirect("/");
}

export const formValidator = [
	body("name").trim().notEmpty().withMessage("Directory name is required"),
];
