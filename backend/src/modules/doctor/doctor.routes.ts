import { Router } from "express";
import { doctorController } from "./doctor.controller";
import { validateData } from "../../common/middlewares/validate.middleware";
import { authGuard } from "../../common/guards/auth.guard";
import { DoctorGuard } from "../../common/guards/role.guard";
import { filterDoctorDto, updateDoctorDto } from "./doctor.dto";

const doctorRoutes = Router();

// Public routes
doctorRoutes.get(
  "/",
  validateData(filterDoctorDto, "query"),
  doctorController.getAll,
);
doctorRoutes.get("/:slug", doctorController.getBySlug);

// Private routes
doctorRoutes.patch(
  "/doctor-profile",
  authGuard,
  DoctorGuard,
  validateData(updateDoctorDto),
  doctorController.updateDoctorProfile,
);

export default doctorRoutes;
