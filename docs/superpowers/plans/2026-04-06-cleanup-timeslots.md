# Cleanup Buggy Timeslots Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Safely delete the 3-week buggy timeslots (timezone offset, Sunday inclusion) from the database and regenerate clean data.

**Architecture:** Use a standalone script with Prisma Client using a tightly scoped `where` clause (matching the start/end dates + strict created timeframe) to perform a Dry Run first, then real deletion.

**Tech Stack:** TypeScript, Prisma Client, Node (via tsx).

---

### Task 1: Create the cleanup script (Dry Run Mode)

**Files:**

- Create: `backend/src/scripts/cleanup.ts`

- [ ] **Step 1: Write the script logic ensuring tightly bounded `where` clause**

```typescript
import { prisma } from "../../config/config.database";

async function main() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(0, 0, 0, 0);

  const endDate = new Date(tomorrow);
  endDate.setDate(endDate.getDate() + 20); // 3 tuần = 21 ngày

  // Lọc cực kỳ an toàn: Dữ liệu bị tạo trong vòng 2 giờ qua
  const recentlyCreated = new Date(Date.now() - 2 * 60 * 60 * 1000);

  const filter = {
    slotDate: {
      gte: tomorrow,
      lte: endDate,
    },
    createdAt: {
      gte: recentlyCreated,
    },
  };

  const badSlots = await prisma.timeSlot.findMany({
    where: filter,
    orderBy: { slotDate: "asc" },
  });

  console.log(
    `🔍 [DRY RUN] Tìm thấy ${badSlots.length} ca khám có khả năng bị lỗi.`,
  );

  if (badSlots.length > 0) {
    console.log(
      "📄 Mẫu 3 bản ghi để kiểm chứng (lưu ý lệch múi giờ và field slotDate có phải Sunday):",
    );
    console.dir(badSlots.slice(0, 3), { depth: null });
  }

  console.log(
    `🛑 Chưa thực thi xóa (Dry Run Mode). Hãy thay thế bằng deleteMany sau khi phê duyệt.`,
  );
}

main()
  .catch(console.error)
  .finally(async () => await prisma.$disconnect());
```

### Task 2: Execute Dry Run Check

- [x] **Step 1: Execute the script with `tsx` and display output**

```bash
cd backend
npx tsx src/scripts/cleanup.ts
```

### Task 3: Execute Real Deletion and Regeneration

- [x] **Step 1: Modify script to `deleteMany`**

Change `findMany(...);` to `deleteMany(filter);` inside `backend/src/scripts/cleanup.ts`.

- [x] **Step 2: Run the script to delete data**
- [x] **Step 3: Call the regenerated Timeslots code**

```bash
cd backend
npx tsx src/scripts/cleanup.ts
# Sau đó chạy lệnh sinh lịch lại (có thể gọi via CURL hoặc tạo API gọi generateNext3Weeks)
```
