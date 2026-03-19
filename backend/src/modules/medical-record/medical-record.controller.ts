import { Request, Response, NextFunction } from "express";
import { medicalRecordService } from "./medical-record.service";
import { filterMedicalRecordDto } from "./medical-record.dto";

export const medicalRecordController = {
  // [Nurse/Staff] Tạo bệnh án
  create: async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.user?.userId) return res.status(401).json({ message: "Unauthorized" });
      const record = await medicalRecordService.create(req.body, req.user.userId);
      res.status(201).json(record);
    } catch (e) { next(e); }
  },

  // [Admin] Danh sách tất cả record
  getAll: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = filterMedicalRecordDto.safeParse(req.query);
      if (!parsed.success) return res.status(400).json({ message: "Query không hợp lệ", errors: parsed.error.flatten() });
      const records = await medicalRecordService.findAll(parsed.data);
      res.json(records);
    } catch (e) { next(e); }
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
