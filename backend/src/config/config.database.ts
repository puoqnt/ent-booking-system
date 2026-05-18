import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

//Tạo connection pool - nhóm các connection
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

//Tạo adapter - cầu nối giữa prisma và database
const adapter = new PrismaPg(pool);

//Tạo prisma client
export const prisma = new PrismaClient({ adapter });
