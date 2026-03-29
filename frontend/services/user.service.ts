import instance from "@/config/axiosClient";

export const userApi = {
  getProfile: async () => {
    const response = await instance.get("/users/me");
    return response.data;
  },

  updateProfile: async (data: {
    fullName?: string;
    phone?: string;
    dateOfBirth?: string;
    gender?: string;
    email?: string;
    address?: string;
  }) => {
    const response = await instance.patch("/users/me", data);
    return response.data;
  },
};
