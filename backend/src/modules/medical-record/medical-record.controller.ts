import { Request, Response, NextFunction } from "express";
import { medicalRecordService } from "./medical-record.service";
import { filterMedicalRecordDto } from "./medical-record.dto";
import { prisma } from "../../config/config.database";

export const medicalRecordController = {
  // [Nurse/Staff] Tạo bệnh án
  create: async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.user?.userId) return res.status(401).json({ message: "Unauthorized" });
      const record = await medicalRecordService.create(req.body, req.user.userId);
      res.status(201).json(record);
    } catch (e) { next(e); }
  },

  // [Admin] Danh sách tất cả bệnh án
  getAll: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = filterMedicalRecordDto.safeParse(req.query);
      if (!parsed.success) {
        return res.status(400).json({
          message: "Query không hợp lệ",
          errors: parsed.error.flatten(),
        });
      }
      const records = await medicalRecordService.findAll(parsed.data);
      res.json(records);
    } catch (e) {
      next(e);
    }
  },

  // [Doctor] Danh sách bệnh án của bác sĩ đang đăng nhập
  getForDoctor: async (req: Request, res: Response, next: NextFunction) => {
    try {
      console.log("[DEBUG-CONTROLLER] getForDoctor - User:", JSON.stringify(req.user));
      
      if (!req.user?.userId) {
        return res.status(401).json({ message: "Unauthorized: Thiếu thông tin người dùng" });
      }

      // 1. Tìm Doctor ID từ User ID
      const doctor = await prisma.doctor.findUnique({
        where: { userId: req.user.userId },
      });

      console.log("[DEBUG-CONTROLLER] Found Doctor:", doctor?.id || "NULL");

      if (!doctor) {
        return res.status(403).json({ message: "Forbidden: Bạn không phải là bác sĩ hoặc chưa được thiết lập hồ sơ" });
      }

      // 2. Parse query và gán doctorId
      const parsed = filterMedicalRecordDto.safeParse(req.query);
      const queryData: any = parsed.success ? { ...parsed.data } : {};
      queryData.doctorId = doctor.id;

      console.log("[DEBUG-CONTROLLER] Final queryData:", JSON.stringify(queryData));

      // 3. Lấy dữ liệu
      const records = await medicalRecordService.findAll(queryData);
      res.json(records);
    } catch (e) {
      console.error("[CONTROLLER-ERROR] getForDoctor failed:", e);
      next(e);
    }
  },

  // [Admin] Tra cứu bệnh án theo mã recordCode
  getByRecordCode: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const record = await medicalRecordService.findByRecordCode(req.params.recordCode as string);
      res.json(record);
    } catch (e) { next(e); }
  },

  // [Admin/Patient] Danh sách bệnh án của 1 bệnh nhân
  getByPatientId: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const records = await medicalRecordService.findByPatientId(req.params.patientId as string);
      res.json(records);
    } catch (e) { next(e); }
  },

  // [Admin] Xác nhận cấp thuốc
  dispense: async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.user?.userId) return res.status(401).json({ message: "Unauthorized" });
      const record = await medicalRecordService.dispense(req.params.id as string, req.user.userId);
      res.json({ message: "Xác nhận cấp thuốc thành công", data: record });
    } catch (e) { next(e); }
  },
};
