import type { Request, Response } from "express";

export async function get(req: Request, res: Response) {
	const files = await req.prisma.file.findMany({
		where: { userId: req.user!.id },
	});

	res.render("index", {
		content: "browser/list",
		files,
	});
}
