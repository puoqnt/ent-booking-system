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
  const [resetTarget, setResetTarget] = useState<{
    id: string;
    name: string;
  } | null>(null);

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
      console.error("Toggle user status error:", error);
      toast.error("Có lỗi xảy ra khi thay đổi trạng thái tài khoản");
    }
  };

  const changeUserRole = async (id: string, roleId: number) => {
    try {
      await userApi.update(id, { roleId });
      toast.success("Cập nhật quyền thành công");
      fetchUsers();
    } catch (error) {
      console.error("Change user role error:", error);
      toast.error("Có lỗi xảy ra khi cập nhật quyền hạn");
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
      console.error("Create user error:", error);
      const errorMessage =
        "Có lỗi xảy ra khi tạo tài khoản, vui lòng thử lại sau";
      toast.error(errorMessage);
      return { success: false, error: (error as Error).message };
    } finally {
      setLoading(false);
    }
  };

  const updateUser = async (
    id: string,
    data: { email?: string; roleId?: number; fullName?: string },
  ) => {
    try {
      await userApi.update(id, data);
      toast.success("Cập nhật tài khoản thành công");
      fetchUsers();
      return { success: true };
    } catch (error) {
      console.error("Update user error:", error);
      toast.error("Có lỗi xảy ra khi cập nhật tài khoản");
      return { success: false };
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
        console.error("Delete user error:", error);
        toast.error("Có lỗi xảy ra khi xóa tài khoản");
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
    createUser,
    updateUser,
    deleteUser,
    resetTarget,
    setResetTarget,
  };
};
