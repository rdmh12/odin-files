import type { Request, Response } from "express";

export async function get(req: Request, res: Response) {
	const userId = req.user!.id;

	const directories = await req.prisma.directory.findMany({
		where: { userId },
		orderBy: { name: "asc" },
	});

	const files = await req.prisma.file.findMany({
		where: { userId },
		orderBy: { name: "asc" },
	});

	res.render("index", {
		content: "browser/list",
		files,
		directories,
	});
}
