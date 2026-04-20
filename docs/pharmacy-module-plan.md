# Pharmacy Module Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Thêm module bán thuốc (kháng sinh, vi sinh...) gắn với hồ sơ bệnh án, cho phép Lễ tân/Admin quản lý tồn kho và Bệnh nhân mua thuốc theo đơn.

**Architecture:**
- **Backend:** Module `pharmacy` độc lập (routes → controller → service), theo pattern đã có. Liên kết `MedicalRecord` thông qua `PrescriptionItem` thay vì ghi chuỗi text.
- **Frontend (Admin):** Trang `/admin/pharmacy` để quản lý thuốc & đơn thuốc. Trang `/admin/inventory` để theo dõi tồn kho.
- **Frontend (Patient):** Trang `/user/pharmacy` để xem đơn thuốc của bản thân.

**Tech Stack:** Prisma, Express 5, Next.js App Router, Zustand, Tailwind CSS.

---

## 📐 Cấu trúc File

### Backend (mới)
| File | Vai trò |
|---|---|
| `backend/prisma/schema/medicine.prisma` | Model `Medicine` + `PrescriptionItem` + `MedicineOrder` |
| `backend/prisma/schema/enums.prisma` | Thêm enum `MedicineCategory`, `OrderStatus` |
| `backend/src/modules/pharmacy/pharmacy.routes.ts` | Định nghĩa routes |
| `backend/src/modules/pharmacy/pharmacy.controller.ts` | Nhận request, gọi service |
| `backend/src/modules/pharmacy/pharmacy.service.ts` | Business logic + DB |
| `backend/src/modules/pharmacy/pharmacy.dto.ts` | Zod schemas validation |

### Frontend (mới)
| File | Vai trò |
|---|---|
| `frontend/app/admin/pharmacy/page.tsx` | Quản lý danh mục thuốc |
| `frontend/app/admin/pharmacy/inventory/page.tsx` | Quản lý tồn kho |
| `frontend/app/admin/pharmacy/orders/page.tsx` | Danh sách đơn thuốc |
| `frontend/app/(public)/user/pharmacy/page.tsx` | Bệnh nhân xem đơn của mình |
| `frontend/types/pharmacy.ts` | TypeScript interfaces |
| `frontend/services/pharmacy.service.ts` | API calls |
| `frontend/hooks/usePharmacy.ts` | Data fetching hook |
| `frontend/hooks/useAdminPharmacy.ts` | Admin hook |

---

## Task 1: Database Schema — Models Thuốc

**Files:**
- Create: `backend/prisma/schema/medicine.prisma`
- Modify: `backend/prisma/schema/enums.prisma`
- Modify: `backend/prisma/schema/medical_record.prisma` (thêm relation)

- [ ] **Step 1: Thêm enums mới vào `enums.prisma`**

```prisma
enum MedicineCategory {
  antibiotic       // Kháng sinh
  probiotic        // Vi sinh
  analgesic        // Giảm đau
  antihistamine    // Kháng histamin (dị ứng)
  decongestant     // Thông mũi
  corticosteroid   // Corticosteroid
  antifungal       // Kháng nấm
  antiviral        // Kháng virus
  supplement       // Vitamin / Bổ sung
  other            // Khác
}

enum OrderStatus {
  pending       // Chờ xử lý
  dispensed     // Đã cấp thuốc
  cancelled     // Đã hủy
  returned      // Đã trả
}

enum MedicineUnit {
  tablet       // Viên/viên nén
  capsule      // Viên nang
  bottle       // Chai
  tube         // Tuýp
  sachet       // Gói
  vial         // Lọ tiêm
  ampoule      // Ống tiêm
}
```

- [ ] **Step 2: Tạo `medicine.prisma` với 3 models**

```prisma
// MEDICINE — Danh mục thuốc
model Medicine {
  id          String           @id @default(uuid()) @db.Uuid
  name        String           @db.VarChar(255)
  genericName String?          @db.VarChar(255) // Tên hoạt chất
  category    MedicineCategory
  unit        MedicineUnit     @default(tablet)
  manufacturer String?         @db.VarChar(255)
  description String?

  // Giá & tồn kho
  price       Int              // Giá bán lẻ (VNĐ)
  stockQty    Int              @default(0)
  minStockQty Int              @default(10) // Ngưỡng cảnh báo tồn thấp

  expiryDate  DateTime?        @db.Date
  isActive    Boolean          @default(true)
  createdAt   DateTime         @default(now())
  updatedAt   DateTime         @updatedAt

  prescriptionItems PrescriptionItem[]

  @@map("medicines")
}

// PRESCRIPTION ITEM — Chi tiết thuốc trong đơn
model PrescriptionItem {
  id              String   @id @default(uuid()) @db.Uuid
  medicalRecordId String   @db.Uuid
  medicineId      String   @db.Uuid

  dosage          String   @db.VarChar(100) // VD: "1 viên 3 lần/ngày"
  quantity        Int
  durationDays    Int
  instructions    String?

  unitPrice       Int      // Giá tại thời điểm kê đơn (snapshot)
  subtotal        Int      // = quantity * unitPrice

  createdAt       DateTime @default(now())

  medicalRecord   MedicalRecord @relation(fields: [medicalRecordId], references: [id])
  medicine        Medicine      @relation(fields: [medicineId], references: [id])

  @@map("prescription_items")
}

// MEDICINE ORDER — Đơn cấp thuốc
model MedicineOrder {
  id              String      @id @default(uuid()) @db.Uuid
  orderCode       String      @unique @db.VarChar(20)
  medicalRecordId String      @unique @db.Uuid
  patientId       String      @db.Uuid
  dispensedById   String?     @db.Uuid

  totalAmount     Int
  status          OrderStatus @default(pending)
  notes           String?

  dispensedAt     DateTime?
  createdAt       DateTime    @default(now())
  updatedAt       DateTime    @updatedAt

  @@map("medicine_orders")
}
```

- [ ] **Step 3: Thêm relation vào `medical_record.prisma`**

Thêm dòng sau vào cuối model `MedicalRecord` (trước `@@map`):

```prisma
  prescriptionItems PrescriptionItem[]
```

- [ ] **Step 4: Đồng bộ DB và generate client**

```bash
cd backend
npx prisma db push
npx prisma generate
```

Expected output: `Your database is now in sync with your Prisma schema.`

---

## Task 2: Backend — DTO Validation

**Files:**
- Create: `backend/src/modules/pharmacy/pharmacy.dto.ts`

- [ ] **Step 1: Tạo file DTO**

```typescript
import { z } from "zod";

export const CreateMedicineSchema = z.object({
  name: z.string().min(1, "Tên thuốc không được để trống"),
  genericName: z.string().optional(),
  category: z.enum([
    "antibiotic","probiotic","analgesic","antihistamine",
    "decongestant","corticosteroid","antifungal","antiviral",
    "supplement","other"
  ]),
  unit: z.enum(["tablet","capsule","bottle","tube","sachet","vial","ampoule"]).default("tablet"),
  manufacturer: z.string().optional(),
  description: z.string().optional(),
  price: z.number().int().positive("Giá phải > 0"),
  stockQty: z.number().int().min(0).default(0),
  minStockQty: z.number().int().min(0).default(10),
  expiryDate: z.string().optional(),
});

export type CreateMedicineDto = z.infer<typeof CreateMedicineSchema>;
export const UpdateMedicineSchema = CreateMedicineSchema.partial();
export type UpdateMedicineDto = z.infer<typeof UpdateMedicineSchema>;

export const UpdateStockSchema = z.object({
  quantity: z.number().int(),
  note: z.string().optional(),
});
export type UpdateStockDto = z.infer<typeof UpdateStockSchema>;

export const CreateOrderSchema = z.object({
  medicalRecordId: z.string().uuid(),
  patientId: z.string().uuid(),
  items: z.array(z.object({
    medicineId: z.string().uuid(),
    dosage: z.string().min(1),
    quantity: z.number().int().positive(),
    durationDays: z.number().int().positive(),
    instructions: z.string().optional(),
  })).min(1, "Đơn thuốc phải có ít nhất 1 loại thuốc"),
  notes: z.string().optional(),
});
export type CreateOrderDto = z.infer<typeof CreateOrderSchema>;
```

---

## Task 3: Backend — Service Logic

**Files:**
- Create: `backend/src/modules/pharmacy/pharmacy.service.ts`

- [ ] **Step 1: Tạo service**

```typescript
import { prisma } from "../../config/config.database";
import { CreateMedicineDto, UpdateMedicineDto, UpdateStockDto, CreateOrderDto } from "./pharmacy.dto";

async function generateOrderCode(): Promise<string> {
  const today = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const count = await prisma.medicineOrder.count();
  return `RX${today}${String(count + 1).padStart(4, "0")}`;
}

export const pharmacyService = {
  async getAllMedicines(params: { category?: string; search?: string; isActive?: boolean }) {
    return prisma.medicine.findMany({
      where: {
        ...(params.isActive !== undefined && { isActive: params.isActive }),
        ...(params.category && { category: params.category as any }),
        ...(params.search && {
          OR: [
            { name: { contains: params.search, mode: "insensitive" } },
            { genericName: { contains: params.search, mode: "insensitive" } },
          ],
        }),
      },
      orderBy: { name: "asc" },
    });
  },

  async getMedicineById(id: string) {
    return prisma.medicine.findUnique({ where: { id } });
  },

  async createMedicine(data: CreateMedicineDto) {
    return prisma.medicine.create({
      data: { ...data, expiryDate: data.expiryDate ? new Date(data.expiryDate) : null },
    });
  },

  async updateMedicine(id: string, data: UpdateMedicineDto) {
    return prisma.medicine.update({ where: { id }, data });
  },

  async updateStock(id: string, data: UpdateStockDto) {
    return prisma.medicine.update({
      where: { id },
      data: { stockQty: { increment: data.quantity } },
    });
  },

  async createOrder(data: CreateOrderDto, staffId: string) {
    const orderCode = await generateOrderCode();
    return await prisma.$transaction(async (tx) => {
      let totalAmount = 0;
      const itemsWithPrice = await Promise.all(
        data.items.map(async (item) => {
          const medicine = await tx.medicine.findUnique({ where: { id: item.medicineId } });
          if (!medicine) throw new Error(`Thuốc không tồn tại: ${item.medicineId}`);
          if (medicine.stockQty < item.quantity) throw new Error(`Không đủ tồn kho: ${medicine.name}`);
          const subtotal = medicine.price * item.quantity;
          totalAmount += subtotal;
          return { ...item, unitPrice: medicine.price, subtotal, medicalRecordId: data.medicalRecordId };
        })
      );

      await tx.prescriptionItem.createMany({ data: itemsWithPrice });

      for (const item of data.items) {
        await tx.medicine.update({
          where: { id: item.medicineId },
          data: { stockQty: { decrement: item.quantity } },
        });
      }

      const order = await tx.medicineOrder.create({
        data: {
          orderCode,
          medicalRecordId: data.medicalRecordId,
          patientId: data.patientId,
          dispensedById: staffId,
          totalAmount,
          status: "dispensed",
          dispensedAt: new Date(),
          notes: data.notes,
        },
      });

      await tx.medicalRecord.update({
        where: { id: data.medicalRecordId },
        data: { isDispensed: true, dispensedById: staffId, dispensedAt: new Date() },
      });

      return order;
    });
  },

  async getAllOrders() {
    return prisma.medicineOrder.findMany({ orderBy: { createdAt: "desc" } });
  },

  async getOrdersByPatient(patientId: string) {
    return prisma.medicineOrder.findMany({
      where: { patientId },
      orderBy: { createdAt: "desc" },
    });
  },

  // Raw query để so sánh 2 cột với nhau
  async getLowStockMedicines() {
    return prisma.$queryRaw`SELECT * FROM medicines WHERE is_active = true AND stock_qty <= min_stock_qty`;
  },
};
```

---

## Task 4: Backend — Controller & Routes

**Files:**
- Create: `backend/src/modules/pharmacy/pharmacy.controller.ts`
- Create: `backend/src/modules/pharmacy/pharmacy.routes.ts`

- [ ] **Step 1: Tạo Controller**

```typescript
import { Request, Response } from "express";
import { pharmacyService } from "./pharmacy.service";
import { CreateMedicineSchema, UpdateMedicineSchema, UpdateStockSchema, CreateOrderSchema } from "./pharmacy.dto";

export const pharmacyController = {
  async getMedicines(req: Request, res: Response) {
    const { category, search, isActive } = req.query;
    const data = await pharmacyService.getAllMedicines({
      category: category as string,
      search: search as string,
      isActive: isActive === "true" ? true : isActive === "false" ? false : undefined,
    });
    res.json({ data });
  },

  async getMedicineById(req: Request, res: Response) {
    const medicine = await pharmacyService.getMedicineById(req.params.id);
    if (!medicine) return res.status(404).json({ message: "Không tìm thấy thuốc" });
    res.json({ data: medicine });
  },

  async createMedicine(req: Request, res: Response) {
    const parsed = CreateMedicineSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: "Dữ liệu không hợp lệ", errors: parsed.error.flatten() });
    const medicine = await pharmacyService.createMedicine(parsed.data);
    res.status(201).json({ data: medicine });
  },

  async updateMedicine(req: Request, res: Response) {
    const parsed = UpdateMedicineSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: "Dữ liệu không hợp lệ", errors: parsed.error.flatten() });
    const medicine = await pharmacyService.updateMedicine(req.params.id, parsed.data);
    res.json({ data: medicine });
  },

  async updateStock(req: Request, res: Response) {
    const parsed = UpdateStockSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: "Dữ liệu không hợp lệ" });
    const medicine = await pharmacyService.updateStock(req.params.id, parsed.data);
    res.json({ data: medicine });
  },

  async createOrder(req: Request, res: Response) {
    const parsed = CreateOrderSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: "Dữ liệu không hợp lệ", errors: parsed.error.flatten() });
    const staffId = (req as any).user?.userId;
    const order = await pharmacyService.createOrder(parsed.data, staffId);
    res.status(201).json({ data: order });
  },

  async getAllOrders(req: Request, res: Response) {
    const orders = await pharmacyService.getAllOrders();
    res.json({ data: orders });
  },

  async getMyOrders(req: Request, res: Response) {
    const { patientId } = req.params;
    const orders = await pharmacyService.getOrdersByPatient(patientId);
    res.json({ data: orders });
  },
};
```

- [ ] **Step 2: Tạo Routes**

```typescript
import { Router } from "express";
import { pharmacyController } from "./pharmacy.controller";
import { authMiddleware } from "../../common/middlewares/auth.middleware";
import { roleGuard } from "../../common/guards/role.guard";

const router = Router();

// Public — xem danh sách thuốc
router.get("/medicines", pharmacyController.getMedicines);
router.get("/medicines/:id", pharmacyController.getMedicineById);

// Admin/Staff only
router.post("/medicines", authMiddleware, roleGuard(["admin", "staff"]), pharmacyController.createMedicine);
router.put("/medicines/:id", authMiddleware, roleGuard(["admin", "staff"]), pharmacyController.updateMedicine);
router.patch("/medicines/:id/stock", authMiddleware, roleGuard(["admin", "staff"]), pharmacyController.updateStock);

// Orders
router.post("/orders", authMiddleware, roleGuard(["admin", "staff"]), pharmacyController.createOrder);
router.get("/orders", authMiddleware, roleGuard(["admin", "staff"]), pharmacyController.getAllOrders);
router.get("/orders/patient/:patientId", authMiddleware, pharmacyController.getMyOrders);

export default router;
```

- [ ] **Step 3: Đăng ký router vào `app.ts`**

```typescript
import pharmacyRouter from "./modules/pharmacy/pharmacy.routes";
app.use("/api/pharmacy", pharmacyRouter);
```

---

## Task 5: Frontend — TypeScript Types

**Files:**
- Create: `frontend/types/pharmacy.ts`

- [ ] **Step 1: Tạo types**

```typescript
export type MedicineCategory =
  | "antibiotic" | "probiotic" | "analgesic" | "antihistamine"
  | "decongestant" | "corticosteroid" | "antifungal" | "antiviral"
  | "supplement" | "other";

export type MedicineUnit = "tablet" | "capsule" | "bottle" | "tube" | "sachet" | "vial" | "ampoule";
export type OrderStatus = "pending" | "dispensed" | "cancelled" | "returned";

export const MEDICINE_CATEGORY_LABELS: Record<MedicineCategory, string> = {
  antibiotic: "Kháng sinh",
  probiotic: "Vi sinh",
  analgesic: "Giảm đau",
  antihistamine: "Kháng histamin",
  decongestant: "Thông mũi",
  corticosteroid: "Corticosteroid",
  antifungal: "Kháng nấm",
  antiviral: "Kháng virus",
  supplement: "Vitamin/Bổ sung",
  other: "Khác",
};

export const MEDICINE_UNIT_LABELS: Record<MedicineUnit, string> = {
  tablet: "Viên", capsule: "Viên nang", bottle: "Chai",
  tube: "Tuýp", sachet: "Gói", vial: "Lọ tiêm", ampoule: "Ống tiêm",
};

export interface Medicine {
  id: string;
  name: string;
  genericName?: string;
  category: MedicineCategory;
  unit: MedicineUnit;
  manufacturer?: string;
  description?: string;
  price: number;
  stockQty: number;
  minStockQty: number;
  expiryDate?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PrescriptionItem {
  id: string;
  medicineId: string;
  medicine: Medicine;
  dosage: string;
  quantity: number;
  durationDays: number;
  instructions?: string;
  unitPrice: number;
  subtotal: number;
}

export interface MedicineOrder {
  id: string;
  orderCode: string;
  medicalRecordId: string;
  patientId: string;
  dispensedById?: string;
  totalAmount: number;
  status: OrderStatus;
  notes?: string;
  dispensedAt?: string;
  createdAt: string;
}

export interface CreateMedicinePayload {
  name: string;
  genericName?: string;
  category: MedicineCategory;
  unit: MedicineUnit;
  price: number;
  stockQty: number;
  minStockQty: number;
  manufacturer?: string;
  description?: string;
  expiryDate?: string;
}
```

---

## Task 6: Frontend — Service & Hook

**Files:**
- Create: `frontend/services/pharmacy.service.ts`
- Create: `frontend/hooks/useAdminPharmacy.ts`

- [ ] **Step 1: Tạo service**

```typescript
import instance from "@/config/axiosClient";
import { CreateMedicinePayload, Medicine, MedicineOrder } from "@/types/pharmacy";

export const pharmacyApi = {
  getMedicines: (params?: { category?: string; search?: string }) =>
    instance.get<{ data: Medicine[] }>("/pharmacy/medicines", { params }).then((r) => r.data.data),

  createMedicine: (payload: CreateMedicinePayload) =>
    instance.post<{ data: Medicine }>("/pharmacy/medicines", payload).then((r) => r.data.data),

  updateMedicine: (id: string, payload: Partial<CreateMedicinePayload>) =>
    instance.put<{ data: Medicine }>(`/pharmacy/medicines/${id}`, payload).then((r) => r.data.data),

  updateStock: (id: string, quantity: number) =>
    instance.patch(`/pharmacy/medicines/${id}/stock`, { quantity }).then((r) => r.data),

  getAllOrders: () =>
    instance.get<{ data: MedicineOrder[] }>("/pharmacy/orders").then((r) => r.data.data),

  getMyOrders: (patientId: string) =>
    instance.get<{ data: MedicineOrder[] }>(`/pharmacy/orders/patient/${patientId}`).then((r) => r.data.data),
};
```

- [ ] **Step 2: Tạo Admin Hook**

```typescript
import { useState, useEffect } from "react";
import { pharmacyApi } from "@/services/pharmacy.service";
import { Medicine, MedicineOrder } from "@/types/pharmacy";

export function useAdminPharmacy() {
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [orders, setOrders] = useState<MedicineOrder[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchMedicines = async () => {
    setLoading(true);
    try {
      const data = await pharmacyApi.getMedicines();
      setMedicines(data);
    } finally {
      setLoading(false);
    }
  };

  const fetchOrders = async () => {
    const data = await pharmacyApi.getAllOrders();
    setOrders(data);
  };

  useEffect(() => {
    fetchMedicines();
    fetchOrders();
  }, []);

  return { medicines, orders, loading, refetchMedicines: fetchMedicines };
}
```

---

## Task 7: Frontend — Admin Pharmacy Page

**Files:**
- Create: `frontend/app/admin/pharmacy/page.tsx`

- [ ] **Step 1: Tạo trang quản lý thuốc**

Trang gồm:
- Thanh tìm kiếm theo tên thuốc
- Bộ lọc theo danh mục (`MedicineCategory`)
- Bảng danh sách thuốc: Tên | Hoạt chất | Danh mục | Đơn vị | Giá | Tồn kho | Trạng thái | Thao tác
- Nút "Thêm thuốc" mở Modal form
- Tồn kho highlight đỏ nếu `stockQty <= minStockQty`

---

## Task 8: Frontend — Patient Pharmacy Page

**Files:**
- Create: `frontend/app/(public)/user/pharmacy/page.tsx`

- [ ] **Step 1: Tạo trang bệnh nhân xem đơn thuốc**

Trang gồm:
- Danh sách đơn thuốc theo từng lần khám
- Chi tiết từng đơn: tên thuốc, liều dùng, số lượng, thời gian dùng, giá
- Trạng thái đơn (Đã cấp / Đang xử lý)

---

## Task 9: Đăng ký Navigation

**Files:**
- Modify: `frontend/components/sidebar` hoặc file menu

- [ ] **Step 1: Thêm mục "Dược phẩm" vào sidebar Admin**

Thêm route `/admin/pharmacy` với icon `Pill` từ `lucide-react`.

---

## Phạm vi KHÔNG làm (YAGNI):
- ❌ Tích hợp thanh toán thuốc qua VNPay
- ❌ Barcode/QR cho từng thuốc
- ❌ Báo cáo doanh thu dược

---

## Verification Plan

1. Tạo thuốc kháng sinh mới qua Admin UI.
2. Tạo đơn thuốc gắn với 1 `MedicalRecord` đã có.
3. Kiểm tra tồn kho bị trừ sau khi tạo đơn.
4. Bệnh nhân vào `/user/pharmacy` thấy đơn của mình.
