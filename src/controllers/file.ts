import type { NextFunction, Request, Response } from "express";
import { matchedData, param, validationResult } from "express-validator";
import constants from "../constants";

export async function download(
	req: Request,
	res: Response,
	next: NextFunction,
) {
	if (!validationResult(req).isEmpty()) return next("route");

	const id = Number(matchedData(req).id);
	const userId = req.user!.id;

	const file = await req.prisma.file.findUnique({
		where: { id, userId },
	});

	if (file == null) return next("route");

	return res.download(file.storageName, file.name, {
		root: constants.fileStoragePath,
	});
}

export const idValidator = [param("id").isInt({ min: 1 })];
