import fs from "node:fs/promises";
import path from "node:path";
import type { NextFunction, Request, Response } from "express";
import { body, matchedData, param, validationResult } from "express-validator";
import * as constants from "../constants";

export async function list(req: Request, res: Response) {
	const userId = req.user!.id;

	const directories = await req.prisma.directory.findMany({
		where: { userId },
	});

	const files = await req.prisma.file.findMany({
		where: { userId, directoryId: null },
	});

	return res.render("index", {
		content: "files-list",
		directories,
		files,
	});
}

export async function editGet(req: Request, res: Response, next: NextFunction) {
	if (!validationResult(req).isEmpty()) return next("route");

	const id = Number(matchedData(req).id);

	const file = await req.prisma.file.findUnique({
		where: { id },
		select: { id: true, name: true },
	});

	if (file == null) return next("route");

	res.render("index", {
		content: "files-edit",
		file,
		errors: {},
	});
}

export async function editPost(req: Request, res: Response) {
	const result = validationResult(req);
	const file = matchedData(req, { onlyValidData: false });

	if (!result.isEmpty()) {
		return res.status(400).render("index", {
			content: "files-edit",
			file,
			errors: result.mapped(),
		});
	}

	await req.prisma.file.update({
		data: { name: file.name },
		where: { id: Number(file.id) },
	});

	res.redirect("/files");
}

export async function deletePost(
	req: Request,
	res: Response,
	next: NextFunction,
) {
	if (!validationResult(req).isEmpty()) return next("route");

	const id = Number(matchedData(req).id);

	const file = await req.prisma.file.findUnique({
		where: { id },
	});

	if (file === null || file.userId !== req.user!.id) return next("route");

	await req.prisma.file.delete({
		where: { id },
	});

	const filePath = path.join(constants.storageDirectory, file.storagePath);

	try {
		await fs.unlink(filePath);
		res.redirect("/files");
	} catch (err) {
		next(err);
	}
}

export async function download(
	req: Request,
	res: Response,
	next: NextFunction,
) {
	if (!validationResult(req).isEmpty()) return next("route");

	const id = Number(matchedData(req).id);

	const file = await req.prisma.file.findUnique({
		where: { id },
	});

	if (file === null || file.userId !== req.user!.id) return next("route");

	const options = {
		root: constants.storageDirectory,
	};

	res.download(file.storagePath, file.name, options, (err) => {
		if (err) next(err);
	});
}

export const idValidator = [param("id").isInt({ min: 1 })];

export const fileValidator = [
	body("name").trim().notEmpty().withMessage("File name can't be empty"),
];
