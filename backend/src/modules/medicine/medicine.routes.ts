import { Router } from "express";
import { medicineController } from "./medicine.controller";
import { validateData } from "../../common/middlewares/validate.middleware";
import { CreateMedicineDto, UpdateMedicineDto } from "./medicine.dto";
import { AdminGuard, PharmacyGuard } from "../../common/guards/role.guard";
import { authGuard } from "../../common/guards/auth.guard";

const router = Router();

// Admin/Pharmacist xem danh sách
router.get("/", authGuard, PharmacyGuard, medicineController.getAll);
router.get("/:id", authGuard, PharmacyGuard, medicineController.getById);

// Admin mới được quản lý (Thêm/Sửa/Xóa)
router.post(
  "/",
  authGuard,
  AdminGuard,
  validateData(CreateMedicineDto),
  medicineController.create,
);
router.patch(
  "/:id",
  authGuard,
  PharmacyGuard,
  validateData(UpdateMedicineDto),
  medicineController.update,
);
router.delete("/:id", AdminGuard, medicineController.delete);

export default router;
