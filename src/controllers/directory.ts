import type { NextFunction, Request, Response } from "express";
import { body, matchedData, param, validationResult } from "express-validator";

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

	await req.prisma.directory.create({
		data: {
			name: directory.name,
			userId: req.user!.id,
		},
	});

	res.redirect("/");
}

export async function editGet(req: Request, res: Response, next: NextFunction) {
	if (!validationResult(req).isEmpty()) return next("route");

	const id = Number(matchedData(req).id);
	const userId = req.user!.id;
	const directory = await req.prisma.directory.findUnique({
		where: { id, userId },
	});

	if (directory == null) return next("route");

	res.render("index", {
		content: "directory/form",
		action: req.originalUrl,
		errors: {},
		directory,
	});
}

export async function editPost(
	req: Request,
	res: Response,
	next: NextFunction,
) {
	const result = validationResult(req);
	const data = matchedData(req, { onlyValidData: false });
	const userId = req.user!.id;
	const id = Number(data.id);
	const name = data.name;

	if (
		(await req.prisma.directory.findUnique({ where: { id, userId } })) == null
	)
		return next("route");

	if (!result.isEmpty()) {
		return res.status(400).render("index", {
			content: "directory/form",
			action: req.originalUrl,
			errors: result.mapped(),
			directory: { id, name },
		});
	}

	await req.prisma.directory.update({
		data: { name },
		where: { id },
	});

	return res.redirect(`/d/${name}/`);
}

export const formValidator = [
	body("name")
		.trim()
		.isLength({ min: 1, max: 255 })
		.matches(/^[ a-zA-Z0-9_-]+$/)
		.withMessage("Invalid directory name")
		.custom(async (name, meta) => {
			const req = meta.req as Request;
			const userId = req.user!.id;
			const directory = await req.prisma.directory.findUnique({
				where: { name_userId: { name, userId } },
			});

			if (directory != null)
				throw new Error("Directory with this name already exists");
		}),
];

export const idValidator = [param("id").isInt({ min: 1 })];
