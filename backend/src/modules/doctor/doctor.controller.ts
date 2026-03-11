import { Request, Response } from "express";
import { doctorService } from "./doctor.service";
import {
  CreateDoctorDto,
  FilterDoctorDto,
  UpdateDoctorDto,
} from "./doctor.dto";
import { prisma } from "../../config/config.database";

export const doctorController = {
  getAll: async (req: Request, res: Response) => {
    try {
      const parsed = FilterDoctorDto.safeParse(req.query);
      if (!parsed.success) {
        return res.status(400).json({
          message: "Query không hợp lệ",
          errors: parsed.error.flatten(),
        });
      }
      const doctors = await doctorService.findAll(parsed.data);
      res.json(doctors);
    } catch (error) {
      res.status(500).json({ message: "Lỗi server" });
    }
  },

  getBySlug: async (req: Request, res: Response) => {
    try {
      const doctor = await doctorService.findBySlug(req.params.slug as string);

      if (!doctor) {
        return res.status(404).json({ message: "Không tìm thấy bác sĩ" });
      }
      res.json(doctor);
    } catch (error) {
      res.status(500).json({ message: "Lỗi server" });
    }
  },

  create: async (req: Request, res: Response) => {
    try {
      const parsed = CreateDoctorDto.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          message: "Dữ liệu không hợp lệ",
          errors: parsed.error.flatten(),
        });
      }
      const doctor = await doctorService.create(parsed.data);
      res.status(201).json(doctor);
    } catch (error) {
      res.status(500).json({ message: "Lỗi server" });
    }
  },

  update: async (req: Request, res: Response) => {
    try {
      const parsed = UpdateDoctorDto.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          message: "Dữ liệu không hợp lệ",
          errors: parsed.error.flatten(),
        });
      }
      const doctor = await doctorService.update(
        req.params.id as string,
        parsed.data,
      );
      res.json(doctor);
    } catch (error) {
      res.status(500).json({ message: "Lỗi server" });
    }
  },

  updateDoctorProfile: async (req: Request, res: Response) => {
    try {
      const parsed = UpdateDoctorDto.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          message: "Dữ liệu không hợp lệ",
          errors: parsed.error.flatten(),
        });
      }
      if (!req.user?.userId) {
        return res
          .status(401)
          .json({ message: "Không tìm thấy id của bác sĩ" });
      }

      const doctorProfile = await prisma.doctor.findUnique({
        where: { userId: req.user.userId },
      });

      if (!doctorProfile) {
        return res.status(404).json({ message: "Không tìm thấy bác sĩ" });
      }

      const doctor = await doctorService.update(doctorProfile.id, parsed.data);
      res.json(doctor);
    } catch (error) {
      res.status(500).json({ message: "Lỗi server" });
    }
  },

  delete: async (req: Request, res: Response) => {
    try {
      await doctorService.softDelete(req.params.id as string);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Lỗi server" });
    }
  },
};
