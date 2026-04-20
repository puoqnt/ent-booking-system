import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function fixRoles() {
  console.log("🛠️  Bắt đầu dọn dẹp và chuẩn hóa Roles...");

  try {
    // 1. Lấy tất cả roles hiện có
    const allRoles = await prisma.role.findMany();
    console.log(`🔍 Tìm thấy ${allRoles.length} roles hiện tại.`);

    // 2. Nhóm các role theo tên lowercase
    const roleGroups: Record<string, typeof allRoles> = {};
    allRoles.forEach((role) => {
      const lowerName = role.name.toLowerCase();
      if (!roleGroups[lowerName]) roleGroups[lowerName] = [];
      roleGroups[lowerName].push(role);
    });

    for (const [lowerName, roles] of Object.entries(roleGroups)) {
      console.log(`\n📄 Xử lý nhóm role: "${lowerName}" (${roles.length} bản ghi)`);

      // Bản ghi chính sẽ là bản ghi đầu tiên, hoặc bản ghi đã là lowercase
      const primaryRole = roles.find(r => r.name === lowerName) || roles[0];
      
      // Nếu tên bản ghi chính không phải lowercase, cập nhật nó
      if (primaryRole.name !== lowerName) {
        await prisma.role.update({
          where: { id: primaryRole.id },
          data: { name: lowerName }
        });
        console.log(`   ✅ Đã cập nhật ID ${primaryRole.id} thành "${lowerName}"`);
      }

      // 3. Xử lý các bản ghi trùng lặp còn lại
      const duplicates = roles.filter(r => r.id !== primaryRole.id);
      for (const dup of duplicates) {
        console.log(`   ⚠️  Phát hiện bản ghi trùng lặp: ID ${dup.id} ("${dup.name}")`);
        
        // Di chuyển tất cả users từ bản ghi trùng lặp sang bản ghi chính
        const updatedUsers = await prisma.user.updateMany({
          where: { roleId: dup.id },
          data: { roleId: primaryRole.id }
        });
        console.log(`      ➡️  Đã chuyển ${updatedUsers.count} users sang ID ${primaryRole.id}`);

        // Xóa bản ghi trùng lặp
        await prisma.role.delete({ where: { id: dup.id } });
        console.log(`      ❌ Đã xóa bản ghi trùng lặp ID ${dup.id}`);
      }
    }

    console.log("\n✨ Hoàn tất dọn dẹp dữ liệu Role!");
  } catch (error) {
    console.error("❌ Lỗi khi thực thi script:", error);
  } finally {
    await prisma.$disconnect();
  }
}

fixRoles();
