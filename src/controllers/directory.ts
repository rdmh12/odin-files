import type { Request, Response } from "express";
import { body, matchedData, validationResult } from "express-validator";

export function newGet(_req: Request, res: Response) {
	res.render("index", {
		content: "directory-form",
		action: "new",
	});
}

export async function newPost(req: Request, res: Response) {
	const result = validationResult(req);
	const directory = matchedData(req, { onlyValidData: false });

	if (!result.isEmpty()) {
		return res.status(400).render("index", {
			content: "directory-form",
			action: "new",
			directory,
		});
	}

	await req.prisma.directory.create({
		data: {
			name: directory.name,
			userId: req.user!.id,
		},
	});

	res.redirect("/files");
}

export const formValidator = [
	body("name").trim().notEmpty().withMessage("Directory name can't be empty"),
];
