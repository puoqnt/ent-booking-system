import express from "express";
import { prisma } from "./config/config.database";

const app = express();

const PORT = process.env.PORT || 3000;

async function main() {
  try {
    //Kiểm tra kết nối database
    await prisma.$connect();
    console.log("Kết nối database thành công!");

    //Khởi động server
    app.listen(PORT, () => {
      console.log(`Server đang chạy tại cổng http://localhost:${PORT}`);
    });
  } catch (error) {
    console.log("Kết nối database thất bại:", error);
  }
}

main();
