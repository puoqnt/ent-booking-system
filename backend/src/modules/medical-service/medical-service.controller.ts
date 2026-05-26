import { Request, Response, NextFunction } from "express";
import { medicalService } from "./medical-service.service";
import { FilterMedicalServiceDto } from "./medical-service.dto";

export const medicalServiceController = {
  create: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const service = await medicalService.create(req.body);
      res.status(201).json({
        success: true,
        message: "Thêm dịch vụ khám thành công",
        data: service,
      });
    } catch (error) {
      next(error);
    }
  },

  getAll: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = FilterMedicalServiceDto.safeParse(req.query);
      if (!parsed.success) {
        return res.status(400).json({
          message: "Query không hợp lệ",
          errors: parsed.error.flatten(),
        });
      }
      const services = await medicalService.findAll(parsed.data);
      res.status(200).json({
        success: true,
        data: services,
      });
    } catch (error) {
      next(error);
    }
  },

  getById: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const service = await medicalService.findById(req.params.id as string);
      res.status(200).json({
        success: true,
        data: service,
      });
    } catch (error) {
      next(error);
    }
  },

  update: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const service = await medicalService.update(req.params.id as string, req.body);
      res.status(200).json({
        success: true,
        message: "Cập nhật dịch vụ khám thành công",
        data: service,
      });
    } catch (error) {
      next(error);
    }
  },

  delete: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await medicalService.delete(req.params.id as string);
      // Nếu result là dịch vụ đã được chuyển sang isActive = false do đã được dùng trước đó
      const isDeactivated = result && 'isActive' in result && !result.isActive;
      res.status(200).json({
        success: true,
        message: isDeactivated 
          ? "Dịch vụ đã được sử dụng trong bệnh án cũ nên đã được chuyển sang trạng thái vô hiệu hóa thay vì xóa hoàn toàn." 
          : "Xóa dịch vụ khám thành công",
      });
    } catch (error) {
      next(error);
    }
  },
};
