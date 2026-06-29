import "dotenv/config";
import { prisma } from "../src/config/config.database";

async function update() {
  try {
    console.log("🔄 Bắt đầu cập nhật displayOrder cho các Session...");

    // Cập nhật Sáng = 1
    const morning = await prisma.sessionConfig.update({
      where: { session: "morning" },
      data: { displayOrder: 1 },
    });
    console.log(`✅ Sáng (morning) -> displayOrder: ${morning.displayOrder}`);

    // Cập nhật Chiều = 2
    const afternoon = await prisma.sessionConfig.update({
      where: { session: "afternoon" },
      data: { displayOrder: 2 },
    });
    console.log(`✅ Chiều (afternoon) -> displayOrder: ${afternoon.displayOrder}`);

    // Cập nhật Tối = 3
    const evening = await prisma.sessionConfig.update({
      where: { session: "evening" },
      data: { displayOrder: 3 },
    });
    console.log(`✅ Tối (evening) -> displayOrder: ${evening.displayOrder}`);

    console.log("🎉 Hoàn tất cập nhật DB!");
  } catch (err) {
    console.error("❌ Lỗi cập nhật:", err);
  } finally {
    await prisma.$disconnect();
  }
}

update();
