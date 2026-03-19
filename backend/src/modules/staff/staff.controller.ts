import { Request, Response } from "express";
import { staffService } from "./staff.service";
import {
  createStaffDto,
  updateStaffDto,
  updateStaffProfileDto,
  filterStaffDto,
} from "./staff.dto";
import { userService } from "../user/user.service"; // Để lấy hàm softDelete nếu cần
import { prisma } from "../../config/config.database";

export const staffController = {
  // [Admin] Khởi tạo nhân viên mới
  create: async (req: Request, res: Response) => {
    try {
      const parsed = createStaffDto.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          message: "Dữ liệu không hợp lệ",
          errors: parsed.error.flatten(),
        });
      }

      const { data, error } = await staffService.create(parsed.data);
      if (error) {
        return res.status(400).json({ message: error });
      }

      res.status(201).json({ message: "Tạo nhân sự thành công", data });
    } catch (error) {
      res.status(500).json({ message: "Lỗi server" });
    }
  },

  // [Admin] Lấy danh sách nhân viên
  getAll: async (req: Request, res: Response) => {
    try {
      const parsed = filterStaffDto.safeParse(req.query);
      if (!parsed.success) {
        return res.status(400).json({
          message: "Tham số tìm kiếm không hợp lệ",
        });
      }

      const staffs = await staffService.findAll(parsed.data);
      res.json(staffs);
    } catch (error) {
      res.status(500).json({ message: "Lỗi server" });
    }
  },

  // [Admin] Chi tiết nhân viên (theo id bảng bằng staff, không phải id của user)
  getById: async (req: Request, res: Response) => {
    try {
      const staff = await staffService.findById(req.params.id as string);
      if (!staff) {
        return res.status(404).json({ message: "Không tìm thấy nhân viên" });
      }
      res.json(staff);
    } catch (error) {
      res.status(500).json({ message: "Lỗi server" });
    }
  },

  // [Admin] Cập nhật nhân viên
  update: async (req: Request, res: Response) => {
    try {
      const parsed = updateStaffDto.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          message: "Dữ liệu không hợp lệ",
          errors: parsed.error.flatten(),
        });
      }

      const { data, error } = await staffService.updateById(
        req.params.id as string,
        parsed.data,
      );

      if (error) {
        return res.status(400).json({ message: error });
      }

      res.json(data);
    } catch (error) {
      res.status(500).json({ message: "Lỗi server" });
    }
  },

  // [Admin] Soft delete (xóa nhân viên qua bảng user id)
  softDelete: async (req: Request, res: Response) => {
    try {
      const staffId = req.params.id as string;
      const staff = await staffService.findById(staffId);
      if (!staff) {
        return res.status(404).json({ message: "Không tìm thấy nhân viên" });
      }

      if (staff.userId) {
        // Cấp bậc có User => Chạy soft delete bảng User
        await userService.softDeleteById(staff.userId);
      } else {
        // Nếu không có User => Xóa cứng bảng Staff (bởi vì schema ko có deletedAt)
        await prisma.staff.delete({
          where: { id: staffId },
        });
      }

      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Lỗi server" });
    }
  },

  // [Staff] Tự cập nhật hồ sơ cá nhân
  updateMyProfile: async (req: Request, res: Response) => {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const parsed = updateStaffProfileDto.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          message: "Dữ liệu không hợp lệ",
          errors: parsed.error.flatten(),
        });
      }

      const { data, error } = await staffService.updateMyProfile(
        userId,
        parsed.data,
      );

      if (error) {
        return res.status(400).json({ message: error });
      }

      res.json({ message: "Cập nhật hồ sơ thành công", data });
    } catch (error) {
      res.status(500).json({ message: "Lỗi server" });
    }
  },
};
