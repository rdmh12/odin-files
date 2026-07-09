import bcrypt from "bcryptjs";
import type { NextFunction, Request, Response } from "express";
import passport from "passport";
import { Strategy } from "passport-local";
import prisma from "./prisma";

passport.use(
	new Strategy(async (username, password, done) => {
		const user = await prisma.user.findUnique({
			where: { username },
		});

		if (user && (await bcrypt.compare(password, user.password))) {
			return done(null, user);
		} else {
			return done(null, false, { message: "Incorrect username or password" });
		}
	}),
);

passport.serializeUser((user, done) => {
	return done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
	const user = await prisma.user.findUnique({
		where: { id: id as number },
		select: { id: true, username: true },
	});

	return done(null, user);
});

export const login = passport.authenticate("local", {
	successRedirect: "/",
	failureRedirect: "/login",
	failureMessage: true,
});

export function logout(req: Request, res: Response, next: NextFunction) {
	req.logout((err) => {
		if (err) return next(err);
		return res.redirect("/");
	});
}

export function authenticatedOnly(
	req: Request,
	res: Response,
	next: NextFunction,
) {
	if (!req.isAuthenticated())
		return res.status(401).render("index", {
			content: "error",
			message: "401: Unauthorized",
		});
	return next();
}

export function unauthenticatedOnly(
	req: Request,
	res: Response,
	next: NextFunction,
) {
	if (req.isAuthenticated()) return res.redirect("/");
	return next();
}
