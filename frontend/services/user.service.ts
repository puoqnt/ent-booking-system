import instance from "@/config/axiosClient";
import {
  UserListResponse,
  User,
  CreateStaffDto,
  CreateDoctorDto,
  Role,
  UpdateMyProfileDto,
} from "@/types/user";

/**
 * Service quản lý User, Profile và Account (Admin)
 */
export const userApi = {
  // --- Profile (Cá nhân) ---
  getProfile: async (): Promise<any> => {
    const response = await instance.get("/users/me");
    return response.data;
  },

  updateProfile: async (data: UpdateMyProfileDto) => {
    const response = await instance.patch("/users/me", data);
    return response.data;
  },

  changePassword: async (oldPassword: string, newPassword: string) => {
    const response = await instance.patch("/users/change-password", {
      oldPassword,
      newPassword,
    });
    return response.data;
  },

  // --- Account Management (Admin) ---
  getAll: async (params?: {
    role?: string;
    isActive?: boolean;
    search?: string;
    page?: number;
    limit?: number;
  }): Promise<User[]> => {
    const response = await instance.get<User[]>("/users", { params });
    return response.data;
  },

  getById: async (id: string) => {
    const response = await instance.get<{ data: User }>(`/users/${id}`);
    return response.data;
  },

  update: async (
    id: string,
    data: Partial<CreateStaffDto | CreateDoctorDto>
  ) => {
    const response = await instance.patch<{ data: User }>(`/users/${id}`, data);
    return response.data;
  },

  softDelete: async (id: string) => {
    const response = await instance.delete(`/users/${id}`);
    return response.data;
  },

  resetPassword: async (id: string, newPassword: string) => {
    const response = await instance.patch(`/users/${id}/reset-password`, {
      newPassword,
    });
    return response.data;
  },

  getRoles: async (): Promise<Role[]> => {
    const response = await instance.get<Role[]>("/users/roles");
    return response.data;
  },

  createDoctor: async (data: CreateDoctorDto) => {
    const response = await instance.post("/doctors", data);
    return response.data;
  },

  createStaff: async (data: CreateStaffDto) => {
    const response = await instance.post("/staff", data);
    return response.data;
  },
};
