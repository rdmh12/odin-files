import type { NextFunction, Request, Response } from "express";
import { body, matchedData, param, validationResult } from "express-validator";

export function newGet(_req: Request, res: Response) {
	res.render("index", {
		content: "directory-form",
		actionType: "new",
		actionPath: "/directory/new",
		errors: {},
	});
}

export async function newPost(req: Request, res: Response) {
	const result = validationResult(req);
	const directory = matchedData(req, { onlyValidData: false });

	if (!result.isEmpty()) {
		return res.status(400).render("index", {
			content: "directory-form",
			actionType: "new",
			actionPath: "/directory/new",
			directory,
			errors: result.mapped(),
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

export async function editGet(req: Request, res: Response, next: NextFunction) {
	if (!validationResult(req).isEmpty()) return next("route");

	const id = Number(matchedData(req).id);

	const directory = await req.prisma.directory.findUnique({
		where: { id, userId: req.user!.id },
	});

	if (directory == null) return next("route");

	res.render("index", {
		content: "directory-form",
		actionType: "edit",
		actionPath: `/directory/${id}/edit`,
		directory,
		errors: {},
	});
}

export async function editPost(req: Request, res: Response) {
	const result = validationResult(req);
	const directory = matchedData(req, { onlyValidData: false });

	if (!result.isEmpty()) {
		return res.status(400).render("index", {
			content: "directory-form",
			actionType: "edit",
			actionPath: `/directory/${directory.id}/edit`,
			directory,
			errors: result.mapped(),
		});
	}

	await req.prisma.directory.update({
		where: { id: Number(directory.id) },
		data: { name: directory.name },
	});

	res.redirect("/files");
}

export const idValidator = [
	param("id")
		.isInt({ min: 1 })
		.custom(async (value, { req }) => {
			const directory = req.prisma.directory.findUnique({
				where: { id: Number(value), userId: req.user!.id },
			});
			if (directory === null) throw new Error();
		}),
];

export const formValidator = [
	body("name").trim().notEmpty().withMessage("Directory name can't be empty"),
];
