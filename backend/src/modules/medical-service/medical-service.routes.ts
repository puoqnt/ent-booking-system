import { Router } from "express";
import { medicalServiceController } from "./medical-service.controller";
import { validateData } from "../../common/middlewares/validate.middleware";
import { CreateMedicalServiceDto, UpdateMedicalServiceDto, FilterMedicalServiceDto } from "./medical-service.dto";
import { AdminGuard, ClinicalGuard } from "../../common/guards/role.guard";
import { authGuard } from "../../common/guards/auth.guard";

const router = Router();

router.get("/", authGuard, ClinicalGuard, medicalServiceController.getAll);
router.get("/:id", authGuard, ClinicalGuard, medicalServiceController.getById);

// Admin mới được quản lý (Thêm/Sửa/Xóa) dịch vụ khám
router.post(
  "/",
  authGuard,
  AdminGuard,
  validateData(CreateMedicalServiceDto),
  medicalServiceController.create,
);
router.patch(
  "/:id",
  authGuard,
  AdminGuard,
  validateData(UpdateMedicalServiceDto),
  medicalServiceController.update,
);
router.delete("/:id", authGuard, AdminGuard, medicalServiceController.delete);

export default router;
