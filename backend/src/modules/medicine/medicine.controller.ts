import { Request, Response, NextFunction } from "express";
import { medicineService } from "./medicine.service";

export const medicineController = {
  create: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const medicine = await medicineService.create(req.body);
      res.status(201).json({
        success: true,
        message: "Thêm thuốc thành công",
        data: medicine,
      });
    } catch (error) {
      next(error);
    }
  },

  getAll: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const medicines = await medicineService.findAll(req.query);
      res.status(200).json({
        success: true,
        data: medicines,
      });
    } catch (error) {
      next(error);
    }
  },

  getById: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const medicine = await medicineService.findById(req.params.id as string);
      res.status(200).json({
        success: true,
        data: medicine,
      });
    } catch (error) {
      next(error);
    }
  },

  update: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const medicine = await medicineService.update(req.params.id as string, req.body);
      res.status(200).json({
        success: true,
        message: "Cập nhật thông tin thuốc thành công",
        data: medicine,
      });
    } catch (error) {
      next(error);
    }
  },

  delete: async (req: Request, res: Response, next: NextFunction) => {
    try {
      await medicineService.delete(req.params.id as string);
      res.status(200).json({
        success: true,
        message: "Xóa thuốc thành công",
      });
    } catch (error) {
      next(error);
    }
  },
};
