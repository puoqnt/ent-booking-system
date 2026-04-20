import { Request, Response, NextFunction } from "express";
import { doctorService } from "./doctor.service";
import {
  createDoctorDto,
  filterDoctorDto,
  updateDoctorDto,
} from "./doctor.dto";
import { prisma } from "../../config/config.database";

export const doctorController = {
  getAll: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = filterDoctorDto.safeParse(req.query);
      if (!parsed.success) return res.status(400).json({ message: "Query không hợp lệ", errors: parsed.error.flatten() });
      const doctors = await doctorService.findAll(parsed.data);
      res.json(doctors);
    } catch (e) { next(e); }
  },

  getBySlug: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const doctor = await doctorService.findBySlug(req.params.id as string);
      if (!doctor) return res.status(404).json({ message: "Không tìm thấy bác sĩ" });
      res.json(doctor);
    } catch (e) { next(e); }
  },

  create: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = createDoctorDto.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ message: "Dữ liệu không hợp lệ", errors: parsed.error.flatten() });
      const doctor = await doctorService.create(parsed.data);
      res.status(201).json(doctor);
    } catch (e) { next(e); }
  },

  update: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = updateDoctorDto.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ message: "Dữ liệu không hợp lệ", errors: parsed.error.flatten() });
      const doctor = await doctorService.update(req.params.id as string, parsed.data);
      res.json(doctor);
    } catch (e) { next(e); }
  },

  updateDoctorProfile: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = updateDoctorDto.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ message: "Dữ liệu không hợp lệ", errors: parsed.error.flatten() });
      if (!req.user?.userId) return res.status(401).json({ message: "Unauthorized" });

      const doctorProfile = await prisma.doctor.findUnique({ where: { userId: req.user.userId } });
      if (!doctorProfile) return res.status(404).json({ message: "Không tìm thấy hồ sơ bác sĩ" });

      const doctor = await doctorService.update(doctorProfile.id, parsed.data);
      res.json(doctor);
    } catch (e) { next(e); }
  },

  getMeProfile: async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.user?.userId) return res.status(401).json({ message: "Unauthorized" });
      const doctor = await prisma.doctor.findUnique({
        where: { userId: req.user.userId },
      });
      if (!doctor) return res.status(404).json({ message: "Không tìm thấy hồ sơ bác sĩ" });

      const years = doctor.practiceStartDate ? 
        new Date().getFullYear() - new Date(doctor.practiceStartDate).getFullYear() : 0;

      res.json({ ...doctor, experienceYears: years });
    } catch (e) { next(e); }
  },

  delete: async (req: Request, res: Response, next: NextFunction) => {
    try {
      await doctorService.softDelete(req.params.id as string);
      res.status(204).send();
    } catch (e) { next(e); }
  },
};
