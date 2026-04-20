import { Request, Response, NextFunction } from "express";
import { categoryService } from "./category.service";

export const categoryController = {
  create: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const category = await categoryService.create(req.body);
      res.status(201).json({
        success: true,
        message: "Tạo danh mục thuốc thành công",
        data: category,
      });
    } catch (error) {
      next(error);
    }
  },

  getAll: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const categories = await categoryService.findAll();
      res.status(200).json({
        success: true,
        data: categories,
      });
    } catch (error) {
      next(error);
    }
  },

  getById: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const category = await categoryService.findById(req.params.id as string);
      res.status(200).json({
        success: true,
        data: category,
      });
    } catch (error) {
      next(error);
    }
  },

  update: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const category = await categoryService.update(req.params.id as string, req.body);
      res.status(200).json({
        success: true,
        message: "Cập nhật danh mục thuốc thành công",
        data: category,
      });
    } catch (error) {
      next(error);
    }
  },

  delete: async (req: Request, res: Response, next: NextFunction) => {
    try {
      await categoryService.delete(req.params.id as string);
      res.status(200).json({
        success: true,
        message: "Xóa danh mục thuốc thành công",
      });
    } catch (error) {
      next(error);
    }
  },
};
