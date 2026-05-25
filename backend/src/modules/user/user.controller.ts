import { Request, Response } from "express";
import { userService } from "./user.service";
import {
  filterUserDto,
  updateUserDto,
  adminResetPasswordDto,
  updateMyProfileDto,
  changePasswordDto,
  lookupByPhoneDto,
  createUserDto,
  relinkUserDto,
} from "./user.dto";

export const userController = {
  // [Admin] Danh sách users
  getAll: async (req: Request, res: Response) => {
    try {
      const parsed = filterUserDto.safeParse(req.query);
      if (!parsed.success) {
        return res.status(400).json({
          message: "Query không hợp lệ",
          errors: parsed.error.flatten(),
        });
      }

      const users = await userService.findAll(parsed.data);
      res.json(users);
    } catch (error) {
      res.status(500).json({ message: "Lỗi server" });
    }
  },

  // [Admin] Danh sách roles (RBAC)
  getAllRoles: async (_req: Request, res: Response) => {
    try {
      const roles = await userService.getAllRoles();
      res.json(roles);
    } catch (error) {
      res.status(500).json({ message: "Lỗi server" });
    }
  },

  // [User] Profile của user đang đăng nhập
  getMyProfile: async (req: Request, res: Response) => {
    try {
      if (!req.user?.userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const user = await userService.getMyProfile(req.user.userId);
      if (!user) {
        return res.status(404).json({ message: "Không tìm thấy tài khoản" });
      }

      res.json(user);
    } catch (error) {
      res.status(500).json({ message: "Lỗi server" });
    }
  },

  // [User] User tự cập nhật profile
  updateMyProfile: async (req: Request, res: Response) => {
    try {
      if (!req.user?.userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const parsed = updateMyProfileDto.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          message: "Dữ liệu không hợp lệ",
          errors: parsed.error.flatten(),
        });
      }

      const result = await userService.updateMyProfile(
        req.user.userId,
        parsed.data,
      );

      if (result.error) {
        return res.status(404).json({ message: result.error });
      }

      res.json({ message: "Cập nhật hồ sơ thành công", data: result.data });
    } catch (error) {
      res.status(500).json({ message: "Lỗi server" });
    }
  },

  // [Admin] Chi tiết 1 user
  getById: async (req: Request, res: Response) => {
    try {
      const user = await userService.findById(req.params.id as string);
      if (!user) {
        return res.status(404).json({ message: "Không tìm thấy người dùng" });
      }

      res.json(user);
    } catch (error) {
      res.status(500).json({ message: "Lỗi server" });
    }
  },

  // [Admin] Cập nhật user (role, isActive...)
  update: async (req: Request, res: Response) => {
    try {
      const parsed = updateUserDto.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          message: "Dữ liệu không hợp lệ",
          errors: parsed.error.flatten(),
        });
      }

      const user = await userService.updateById(
        req.params.id as string,
        parsed.data,
      );
      res.json(user);
    } catch (error) {
      res.status(500).json({ message: "Lỗi server" });
    }
  },

  // [Admin] Reset mật khẩu trực tiếp
  adminResetPassword: async (req: Request, res: Response) => {
    try {
      const parsed = adminResetPasswordDto.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          message: "Dữ liệu không hợp lệ",
          errors: parsed.error.flatten(),
        });
      }

      const user = await userService.adminResetPassword(
        req.params.id as string,
        parsed.data,
      );
      res.json({ message: "Đặt lại mật khẩu thành công", data: user });
    } catch (error) {
      res.status(500).json({ message: "Lỗi server" });
    }
  },

  // [Admin] Soft delete user
  softDelete: async (req: Request, res: Response) => {
    try {
      await userService.softDeleteById(req.params.id as string);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Lỗi server" });
    }
  },

  // [User] Đổi mật khẩu
  changePassword: async (req: Request, res: Response) => {
    try {
      if (!req.user?.userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const parsed = changePasswordDto.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          message: "Dữ liệu không hợp lệ",
          errors: parsed.error.flatten(),
        });
      }

      const { data, error } = await userService.changePassword(
        req.user.userId,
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

  // [Admin] Tra cứu hồ sơ theo phone + roleId
  lookupProfile: async (req: Request, res: Response) => {
    try {
      const parsed = lookupByPhoneDto.safeParse(req.query);
      if (!parsed.success) {
        return res.status(400).json({ message: "Query không hợp lệ", errors: parsed.error.flatten() });
      }

      const { data, error } = await userService.lookupProfileByPhone(parsed.data);

      if (error) return res.status(400).json({ message: error });
      if (!data) return res.status(404).json({ message: "Không tìm thấy hồ sơ với số điện thoại này" });

      res.json(data);
    } catch (error) {
      res.status(500).json({ message: "Lỗi server" });
    }
  },

  // [Admin] Tạo tài khoản + liên kết hồ sơ
  createUser: async (req: Request, res: Response) => {
    try {
      if (!req.user?.userId) return res.status(401).json({ message: "Unauthorized" });

      const parsed = createUserDto.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: "Dữ liệu không hợp lệ", errors: parsed.error.flatten() });
      }

      const result = await userService.createUserWithLink(parsed.data, req.user.userId);
      res.status(201).json({ message: "Tạo tài khoản thành công", data: result });
    } catch (error: any) {
      const status = error?.statusCode ?? 500;
      res.status(status).json({ message: error?.message ?? "Lỗi server" });
    }
  },

  // [Admin] Gán lại liên kết hồ sơ ↔ tài khoản
  relinkProfile: async (req: Request, res: Response) => {
    try {
      if (!req.user?.userId) return res.status(401).json({ message: "Unauthorized" });

      const parsed = relinkUserDto.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: "Dữ liệu không hợp lệ", errors: parsed.error.flatten() });
      }

      const result = await userService.relinkProfile(parsed.data, req.user.userId);
      res.json(result);
    } catch (error: any) {
      const status = error?.statusCode ?? 500;
      res.status(status).json({ message: error?.message ?? "Lỗi server" });
    }
  },
};
