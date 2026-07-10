import path from "node:path";
import { PrismaSessionStore } from "@quixo3/prisma-session-store";
import express, {
	type NextFunction,
	type Request,
	type Response,
} from "express";
import session from "express-session";
import multer from "multer";
import passport from "passport";
import * as auth from "./auth";
import * as constants from "./constants";
import * as directory from "./controllers/directory";
import * as files from "./controllers/files";
import * as login from "./controllers/login";
import * as upload from "./controllers/upload";
import prisma from "./prisma";

const app = express();
const uploader = multer({ dest: constants.storageDirectory });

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

app.get("/", (_req: Request, res: Response) => {
	res.render("index", {
		content: "welcome",
	});
});

app.get("/login", auth.unauthenticatedOnly, login.get);
app.post("/login", auth.unauthenticatedOnly, auth.login);
app.get("/logout", auth.authenticatedOnly, auth.logout);
app.get("/upload", auth.authenticatedOnly, upload.get);
app.post("/upload", uploader.single("file"), upload.post);
app.get("/files", auth.authenticatedOnly, files.list);
app.post(
	"/files/:id/delete",
	auth.authenticatedOnly,
	files.idValidator,
	files.deletePost,
);
app.get(
	"/files/:id/edit",
	auth.authenticatedOnly,
	files.idValidator,
	files.editGet,
);
app.post(
	"/files/:id/edit",
	auth.authenticatedOnly,
	files.idValidator,
	files.formValidator,
	files.editPost,
);
app.get(
	"/files/:id/download",
	auth.authenticatedOnly,
	files.idValidator,
	files.download,
);
app.get(
	"/directory/:id/edit",
	auth.authenticatedOnly,
	directory.idValidator,
	directory.editGet,
);
app.post(
	"/directory/:id/edit",
	auth.authenticatedOnly,
	directory.idValidator,
	directory.formValidator,
	directory.editPost,
);
app.get("/directory/new", auth.authenticatedOnly, directory.newGet);
app.post(
	"/directory/new",
	auth.authenticatedOnly,
	directory.formValidator,
	directory.newPost,
);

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
