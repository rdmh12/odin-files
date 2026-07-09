import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";
import { PrismaClient } from "../generated/prisma/client";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

await prisma.user.createMany({
	data: [
		{ username: "user1", password: await bcrypt.hash("user1", 10) },
		{ username: "user2", password: await bcrypt.hash("user2", 10) },
		{ username: "user3", password: await bcrypt.hash("user3", 10) },
	],
});
