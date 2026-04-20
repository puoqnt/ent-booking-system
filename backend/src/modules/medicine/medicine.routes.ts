import { Router } from "express";
import { medicineController } from "./medicine.controller";
import { validateData } from "../../common/middlewares/validate.middleware";
import { CreateMedicineDto, UpdateMedicineDto } from "./medicine.dto";
import { AdminGuard } from "../../common/guards/role.guard";

const router = Router();

// Public hoặc Doctor có thể xem thuốc (phục vụ việc chọn thuốc khi kê đơn)
router.get("/", medicineController.getAll);
router.get("/:id", medicineController.getById);

// Admin mới được quản lý (Thêm/Sửa/Xóa)
router.post("/", AdminGuard, validateData(CreateMedicineDto), medicineController.create);
router.patch("/:id", AdminGuard, validateData(UpdateMedicineDto), medicineController.update);
router.delete("/:id", AdminGuard, medicineController.delete);

export default router;
