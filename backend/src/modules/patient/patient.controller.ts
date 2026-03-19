import { Request, Response } from "express";
import { patientService } from "./patient.service";
import { createPatientDto, filterPatientDto, updatePatientProfileDto } from "./patient.dto";

export const patientController = {
  create: async (req: Request, res: Response) => {
    try {
      const data = createPatientDto.parse(req.body);
      const patient = await patientService.create(data);
      res.status(201).json(patient);
    } catch (error: any) {
      if (error.name === "ZodError") {
        return res.status(400).json({ errors: error.errors });
      }
      res.status(400).json({ message: error.message });
    }
  },

  searchByPhone: async (req: Request, res: Response) => {
    try {
      const { phone } = req.query;
      if (!phone) {
        return res.status(400).json({ message: "Vui lòng cung cấp số điện thoại" });
      }
      
      // Trả về một MẢNG các bệnh nhân dùng chung SĐT
      const patients = await patientService.findByPhone(phone as string);
      res.json(patients);
    } catch (error: any) {
      res.status(500).json({ message: "Lỗi Server", error: error.message });
    }
  },

  getAll: async (req: Request, res: Response) => {
    try {
      const filter = filterPatientDto.parse(req.query);
      const patients = await patientService.findAll(filter);
      res.json(patients);
    } catch (error: any) {
      if (error.name === "ZodError") {
        return res.status(400).json({ errors: error.errors });
      }
      res.status(500).json({ message: "Lỗi Server", error: error.message });
    }
  },

  getById: async (req: Request, res: Response) => {
    try {
      const patient = await patientService.findById(req.params.id as string);
      if (!patient) {
        return res.status(404).json({ message: "Không tìm thấy bệnh nhân" });
      }
      res.json(patient);
    } catch (error: any) {
      res.status(500).json({ message: "Lỗi Server", error: error.message });
    }
  },

  update: async (req: Request, res: Response) => {
    try {
      const data = updatePatientProfileDto.parse(req.body);
      const patient = await patientService.updateProfile(req.params.id as string, data);
      res.json(patient);
    } catch (error: any) {
      if (error.name === "ZodError") {
        return res.status(400).json({ errors: error.errors });
      }
      res.status(400).json({ message: error.message });
    }
  },

  softDelete: async (req: Request, res: Response) => {
    try {
      await patientService.softDelete(req.params.id as string);
      res.json({ message: "Đã xóa hồ sơ bệnh nhân thành công" });
    } catch (error: any) {
      res.status(500).json({ message: "Lỗi Server", error: error.message });
    }
  },
};
