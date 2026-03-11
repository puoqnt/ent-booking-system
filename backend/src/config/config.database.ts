import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../prisma/generated/prisma/client";

//Tạo connection pool
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

//Tạo adapter
const adapter = new PrismaPg(pool);

//Tạo prisma client
export const prisma = new PrismaClient({ adapter });
