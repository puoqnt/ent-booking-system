import { Request, Response, NextFunction } from "express";
import { appointmentService } from "./appointment.service";
import {
  createAppointmentDto,
  searchAppointmentDto,
  cancelAppointmentDto,
} from "./appointment.dto";

export const appointmentController = {
  create: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = createAppointmentDto.parse(req.body);
      const userId = req.user?.userId;
      const appointment = await appointmentService.create(data, userId);
      res.status(201).json(appointment);
    } catch (error: any) {
      if (error.name === "ZodError") return res.status(400).json({ errors: error.errors });
      next(error);
    }
  },



  search: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const query = searchAppointmentDto.parse(req.query);
      const appointments = await appointmentService.search(query);
      res.json(appointments);
    } catch (error: any) {
      if (error.name === "ZodError") {
        return res.status(400).json({ 
          success: false, 
          message: "Tham số tìm kiếm không hợp lệ", 
          errors: error.errors 
        });
      }
      console.error("[Appointment Search Controller Error]:", error.message);
      next(error);
    }
  },

  searchForDoctor: async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.user?.userId) return res.status(401).json({ message: "Unauthorized" });
      const query = searchAppointmentDto.parse(req.query);
      const appointments = await appointmentService.searchForDoctor(req.user.userId, query);
      res.json(appointments);
    } catch (error: any) {
      if (error.name === "ZodError") {
        return res.status(400).json({ 
          success: false, 
          message: "Tham số tìm kiếm không hợp lệ", 
          errors: error.errors 
        });
      }
      console.error("[Search Doctor Controller Error]:", error.message);
      next(error);
    }
  },

  startExamForDoctor: async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.user?.userId) return res.status(401).json({ message: "Unauthorized" });
      const appointment = await appointmentService.startExam(req.params.id as string);
      res.json({ message: "Bắt đầu khám", data: appointment });
    } catch (e) { next(e); }
  },

  completeForDoctor: async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.user?.userId) return res.status(401).json({ message: "Unauthorized" });
      const appointment = await appointmentService.complete(req.params.id as string);
      res.json({ message: "Hoàn thành ca khám", data: appointment });
    } catch (e) { next(e); }
  },

  getById: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const appointment = await appointmentService.findById(req.params.id as string);
      res.json(appointment);
    } catch (e) { next(e); }
  },

  getMyAppointments: async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.user?.userId) return res.status(401).json({ message: "Unauthorized" });
      const appointments = await appointmentService.findMyAppointments(req.user.userId);
      res.json(appointments);
    } catch (e) { next(e); }
  },

  getTodayStats: async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const stats = await appointmentService.getTodayStats();
      res.json(stats);
    } catch (e) { next(e); }
  },

  checkIn: async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.user?.userId) return res.status(401).json({ message: "Unauthorized" });
      const appointment = await appointmentService.checkIn(req.params.id as string, { confirmedByUserId: req.user.userId });
      res.json({ message: "Check-in thành công", data: appointment });
    } catch (e) { next(e); }
  },

  startExam: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const appointment = await appointmentService.startExam(req.params.id as string);
      res.json({ message: "Bắt đầu khám", data: appointment });
    } catch (e) { next(e); }
  },

  complete: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const appointment = await appointmentService.complete(req.params.id as string);
      res.json({ message: "Hoàn thành ca khám", data: appointment });
    } catch (e) { next(e); }
  },

  confirm: async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.user?.userId) return res.status(401).json({ message: "Unauthorized" });
      const appointment = await appointmentService.confirm(req.params.id as string, req.user.userId);
      res.json({ message: "Xác nhận lịch hẹn thành công", data: appointment });
    } catch (e) { next(e); }
  },

  cancel: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = cancelAppointmentDto.parse(req.body);
      const appointment = await appointmentService.cancel(req.params.id as string, data);
      res.json({ message: "Hủy lịch hẹn thành công", data: appointment });
    } catch (error: any) {
      if (error.name === "ZodError") return res.status(400).json({ errors: error.errors });
      next(error);
    }
  },
};
