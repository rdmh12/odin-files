import type { Request, Response } from "express";

export function get(_req: Request, res: Response) {
	res.render("index", {
		content: "login",
	});
}
