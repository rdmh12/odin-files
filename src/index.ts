import path from "node:path";
import { PrismaSessionStore } from "@quixo3/prisma-session-store";
import express, {
	type NextFunction,
	type Request,
	type Response,
} from "express";
import session from "express-session";
import passport from "passport";
import * as auth from "./auth";
import * as login from "./controllers/login";
import prisma from "./prisma";
import browser from "./routes/browser";
import directory from "./routes/directory";
import file from "./routes/file";
import upload from "./routes/upload";

const app = express();

app.set("views", path.join("src", "views"));
app.set("view engine", "ejs");

app.use(
	session({
		secret: process.env.SESSION_SECRET ?? "",
		resave: false,
		saveUninitialized: false,
		cookie: {
			maxAge: 14 * 24 * 60 * 60 * 1000,
		},
		store: new PrismaSessionStore(prisma, {
			checkPeriod: 2 * 60 * 1000,
			dbRecordIdIsSessionId: true,
			dbRecordIdFunction: undefined,
		}),
	}),
);

app.use(passport.session());
app.use(express.static("public"));
app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => {
	req.prisma = prisma;
	res.locals.user = req.user;
	return next();
});

app.get("/", (req: Request, res: Response) => {
	if (!req.isAuthenticated()) {
		return res.render("index", {
			content: "welcome",
		});
	}

	res.redirect("/d/");
});

app.use("/d", auth.authenticatedOnly, browser);
app.get("/login", auth.unauthenticatedOnly, login.get);
app.post("/login", auth.unauthenticatedOnly, auth.login);
app.get("/logout", auth.authenticatedOnly, auth.logout);
app.use("/upload", auth.authenticatedOnly, upload);
app.use("/directory", auth.authenticatedOnly, directory);
app.use("/file", auth.authenticatedOnly, file);

app.use((_req: Request, res: Response) => {
	res.status(404).render("index", {
		content: "error",
		message: "404: Not Found",
	});
});

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
	console.error(err.stack);
	res.status(500).render("index", {
		content: "error",
		message: "500: Internal Server Error",
	});
});

const port = process.env.PORT ?? 3000;

app.listen(port, (err) => {
	if (err) {
		console.error(err);
	} else {
		console.log("listening on port", port);
	}
});
