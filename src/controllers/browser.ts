import type { NextFunction, Request, Response } from "express";

export async function get(req: Request, res: Response, next: NextFunction) {
	const directoryName = req.params.name;
	const userId = req.user!.id;

	if (directoryName == null) {
		const directories = await req.prisma.directory.findMany({
			where: { userId },
			orderBy: { name: "asc" },
		});

		const files = await req.prisma.file.findMany({
			where: { userId, directoryId: null },
			orderBy: { name: "asc" },
		});

		return res.render("index", {
			content: "browser/list",
			files,
			directories,
		});
	}

	const directory = await req.prisma.directory.findUnique({
		where: {
			name_userId: { name: directoryName as string, userId },
		},
		include: { files: true },
	});

	if (directory == null) return next("route");

	res.render("index", {
		content: "browser/list",
		files: directory.files,
		directory,
	});
}
