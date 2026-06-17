import instance from "@/config/axiosClient"

export const Patient = {
    getAll: async() => {
        try {
            const res = await instance.get("/patients");
            return res.data;
        } catch (error) {
            
        }
    }
}