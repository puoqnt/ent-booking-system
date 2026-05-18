import { Router } from "express";
import { medicalRecordController } from "./medical-record.controller";
import { authGuard } from "../../common/guards/auth.guard";
import {
  AdminGuard,
  ClinicalGuard,
  PharmacyGuard,
} from "../../common/guards/role.guard";
import { validateData } from "../../common/middlewares/validate.middleware";
import { createMedicalRecordDto } from "./medical-record.dto";

const router = Router();

/**
 * @swagger
 * /api/medical-records:
 *   post:
 *     tags: [Medical Records]
 *     summary: Y tá tạo bệnh án sau khi bác sĩ khám xong (Nurse/Admin)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [appointmentId, diagnosis]
 *             properties:
 *               appointmentId: { type: string }
 *               diagnosis:     { type: string }
 *               icd10Code:     { type: string, example: "J00" }
 *               prescription:  { type: string }
 *               entSymptoms:   { type: string }
 *               notes:         { type: string }
 *     responses:
 *       201: { description: Bệnh án đã tạo }
 *   get:
 *     tags: [Medical Records]
 *     summary: Danh sách tất cả bệnh án (Admin)
 *     parameters:
 *       - in: query
 *         name: isDispensed
 *         schema: { type: boolean }
 *       - in: query
 *         name: date
 *         schema: { type: string, format: date }
 *     responses:
 *       200: { description: Danh sách bệnh án }
 */
router.post(
  "/",
  authGuard,
  ClinicalGuard,
  validateData(createMedicalRecordDto),
  medicalRecordController.create,
);

// Route cho bác sĩ lấy bệnh án của mình
router.get("/doctor", authGuard, medicalRecordController.getForDoctor);

router.get("/", authGuard, PharmacyGuard, medicalRecordController.getAll);

/**
 * @swagger
 * /api/medical-records/code/{recordCode}:
 *   get:
 *     tags: [Medical Records]
 *     summary: Tra cứu bệnh án theo mã (dùng ở quầy cấp thuốc) (Staff)
 *     parameters:
 *       - in: path
 *         name: recordCode
 *         required: true
 *         schema: { type: string }
 *         description: "Mã bệnh án (VD: BA-XYZ123)"
 *     responses:
 *       200: { description: Thông tin bệnh án }
 *       404: { description: Không tìm thấy mã bệnh án }
 */
router.get(
  "/code/:recordCode",
  authGuard,
  ClinicalGuard,
  medicalRecordController.getByRecordCode,
);

/**
 * @swagger
 * /api/medical-records/patient/{patientId}:
 *   get:
 *     tags: [Medical Records]
 *     summary: Lịch sử bệnh án của một bệnh nhân (Staff)
 *     parameters:
 *       - in: path
 *         name: patientId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Danh sách bệnh án của bệnh nhân }
 */
router.get(
  "/patient/:patientId",
  authGuard,
  medicalRecordController.getByPatientId,
);

/**
 * @swagger
 * /api/medical-records/{id}/dispense:
 *   patch:
 *     tags: [Medical Records]
 *     summary: Xác nhận đã cấp thuốc cho bệnh nhân (Admin/Dược sĩ)
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Đã xác nhận cấp thuốc }
 */
router.patch(
  "/:id/dispense",
  authGuard,
  PharmacyGuard,
  medicalRecordController.dispense,
);

export default router;
