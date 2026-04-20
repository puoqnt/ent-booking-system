import { Router } from "express";
import { categoryController } from "./category.controller";
import { validateData } from "../../common/middlewares/validate.middleware";
import { CreateCategoryDto, UpdateCategoryDto } from "./category.dto";
import { AdminGuard } from "../../common/guards/role.guard";

const router = Router();

// Public hoặc Doctor có thể xem danh mục (phục vụ việc chọn thuốc)
router.get("/", categoryController.getAll);
router.get("/:id", categoryController.getById);

// Admin mới được quản lý (Thêm/Sửa/Xóa)
router.post("/", AdminGuard, validateData(CreateCategoryDto), categoryController.create);
router.patch("/:id", AdminGuard, validateData(UpdateCategoryDto), categoryController.update);
router.delete("/:id", AdminGuard, categoryController.delete);

export default router;
