import {
	PrismaClient,
	User as PrismaUser,
} from "../../generated/prisma/client";

type AuthenticatedUser = Pick<PrismaUser, "id" | "username">;

declare global {
	namespace Express {
		interface User extends AuthenticatedUser {}

		interface Request {
			user?: AuthenticatedUser;
			prisma: PrismaClient;
		}
	}
}
