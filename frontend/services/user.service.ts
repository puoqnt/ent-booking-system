import instance from "@/config/axiosClient";
import {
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
  getProfile: async (): Promise<User> => {
    try {
      const response = await instance.get("/users/me");
      return response.data;
    } catch (error) {
      console.error("Get profile failed:", error);
      throw error;
    }
  },

  updateProfile: async (data: UpdateMyProfileDto) => {
    try {
      const response = await instance.patch("/users/me", data);
      return response.data;
    } catch (error) {
      console.error("Update profile failed:", error);
      throw error;
    }
  },

  changePassword: async (oldPassword: string, newPassword: string) => {
    try {
      const response = await instance.patch("/users/change-password", {
        oldPassword,
        newPassword,
      });
      return response.data;
    } catch (error) {
      console.error("Change password failed:", error);
      throw error;
    }
  },

  // --- Account Management (Admin) ---
  getAll: async (params?: {
    role?: string;
    isActive?: boolean;
    search?: string;
    page?: number;
    limit?: number;
  }): Promise<User[]> => {
    try {
      const response = await instance.get<User[]>("/users", { params });
      return response.data;
    } catch (error) {
      console.error("Get all users failed:", error);
      throw error;
    }
  },

  getById: async (id: string) => {
    try {
      const response = await instance.get<{ data: User }>(`/users/${id}`);
      return response.data;
    } catch (error) {
      console.error("Get user by id failed:", error);
      throw error;
    }
  },

  update: async (
    id: string,
    data: Partial<CreateStaffDto | CreateDoctorDto>,
  ) => {
    try {
      const response = await instance.patch<{ data: User }>(
        `/users/${id}`,
        data,
      );
      return response.data;
    } catch (error) {
      console.error("Update user failed:", error);
      throw error;
    }
  },

  softDelete: async (id: string) => {
    try {
      const response = await instance.delete(`/users/${id}`);
      return response.data;
    } catch (error) {
      console.error("Delete user failed:", error);
      throw error;
    }
  },

  resetPassword: async (id: string, newPassword: string) => {
    try {
      const response = await instance.patch(`/users/${id}/reset-password`, {
        newPassword,
      });
      return response.data;
    } catch (error) {
      console.error("Reset password failed:", error);
      throw error;
    }
  },

  getRoles: async (): Promise<Role[]> => {
    try {
      const response = await instance.get<Role[]>("/users/roles");
      return response.data;
    } catch (error) {
      console.error("Get roles failed:", error);
      throw error;
    }
  },

  createDoctor: async (data: CreateDoctorDto) => {
    try {
      const response = await instance.post("/doctors", data);
      return response.data;
    } catch (error) {
      console.error("Create doctor failed:", error);
      throw error;
    }
  },

  createStaff: async (data: CreateStaffDto) => {
    try {
      const response = await instance.post("/staff", data);
      return response.data;
    } catch (error) {
      console.error("Create staff failed:", error);
      throw error;
    }
  },

  createPatient: async (data: any) => {
    try {
      const response = await instance.post("/patients", data);
      return response.data;
    } catch (error) {
      console.error("Create patient failed:", error);
      throw error;
    }
  },

  // --- Phone-linked account creation (Admin) ---

  lookupProfile: async (phone: string, roleId: number): Promise<{
    id: string;
    fullName: string;
    phone: string | null;
    avatarUrl: string | null;
    hasAccount: boolean;
    profileType: "staff" | "patient" | "doctor";
  }> => {
    const response = await instance.get("/users/lookup", {
      params: { phone, roleId },
    });
    return response.data;
  },

  createUser: async (data: {
    phone: string;
    roleId: number;
    email: string;
    password: string;
  }) => {
    const response = await instance.post("/users", data);
    return response.data;
  },

  relinkProfile: async (data: {
    profileId: string;
    newUserId: string;
    profileType: "staff" | "patient" | "doctor";
  }) => {
    const response = await instance.post("/users/relink", data);
    return response.data;
  },
};
