import { useState, useEffect, useCallback } from "react";
import { userApi } from "@/services/user.service";
import { User, Role, CreateStaffDto, CreateDoctorDto } from "@/types/user";
import { toast } from "react-hot-toast";
import { UserRoleName } from "@/types/enum";

export const useUsers = (initialFilters = {}) => {
  const [users, setUsers] = useState<User[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState(initialFilters);

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      const res = await userApi.getAll(filters);
      setUsers(res);
    } catch (error: unknown) {
      toast.error("Không thể tải danh sách người dùng");
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  const fetchRoles = async () => {
    try {
      const res = await userApi.getRoles();
      setRoles(res);
    } catch (error) {
      console.error("Lỗi tải danh sách roles", error);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  useEffect(() => {
    fetchRoles();
  }, []);

  const toggleUserStatus = async (id: string, currentStatus: boolean) => {
    try {
      await userApi.update(id, { isActive: !currentStatus });
      toast.success(
        currentStatus ? "Đã khóa tài khoản" : "Đã mở khóa tài khoản",
      );
      fetchUsers();
    } catch (error) {
      toast.error("Thao tác thất bại");
    }
  };

  const changeUserRole = async (id: string, roleId: number) => {
    try {
      await userApi.update(id, { roleId });
      toast.success("Cập nhật quyền thành công");
      fetchUsers();
    } catch (error) {
      toast.error("Cập nhật quyền thất bại");
    }
  };

  const resetPassword = async (id: string, fullName: string) => {
    const newPassword = Math.random().toString(36).slice(-8); // Random pass 8 ký tự
    if (
      confirm(
        `Bạn có chắc chắn muốn đặt lại mật khẩu cho "${fullName}"? Mật khẩu mới sẽ là: ${newPassword}`,
      )
    ) {
      try {
        await userApi.resetPassword(id, newPassword);
        alert(
          `Mật khẩu của "${fullName}" đã được đổi thành: ${newPassword}\nHãy copy và gửi cho họ.`,
        );
        toast.success("Đã đặt lại mật khẩu");
      } catch (error) {
        toast.error("Đặt lại mật khẩu thất bại");
      }
    }
  };

  const createUser = async (
    data: CreateStaffDto | CreateDoctorDto,
    roleName: UserRoleName,
  ) => {
    try {
      setLoading(true);
      if (roleName === "doctor") {
        await userApi.createDoctor(data as CreateDoctorDto);
      } else {
        await userApi.createStaff(data as CreateStaffDto);
      }
      toast.success("Tạo tài khoản thành công");
      fetchUsers();
      return { success: true };
    } catch (error: unknown) {
      const errorMessage =
        (error as any)?.response?.data?.message || "Lỗi khi tạo tài khoản";
      toast.error(errorMessage);
      return { success: false, error: (error as Error).message };
    } finally {
      setLoading(false);
    }
  };

  const deleteUser = async (id: string, fullName: string) => {
    if (
      confirm(
        `Bạn có chắc chắn muốn xóa tài khoản "${fullName}"? Hành động này không thể hoàn tác.`,
      )
    ) {
      try {
        await userApi.softDelete(id);
        toast.success("Đã xóa tài khoản");
        fetchUsers();
      } catch (error) {
        toast.error("Xóa tài khoản thất bại");
      }
    }
  };

  return {
    users,
    roles,
    loading,
    filters,
    setFilters,
    refresh: fetchUsers,
    toggleUserStatus,
    changeUserRole,
    resetPassword,
    createUser,
    deleteUser,
  };
};
