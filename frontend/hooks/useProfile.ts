import { useState, useEffect } from "react";
import { useAuthStore } from "@/store/useAuthStore";
import { userApi } from "@/services/user.service";
import { GenderType } from "@/types/enum";

export type UserProfileFormState = {
  fullName: string;
  phone: string;
  email: string;
  dateOfBirth: string;
  gender: GenderType;
  address: string;
};

export function useProfile() {
  const { user } = useAuthStore();
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [profile, setProfile] = useState<UserProfileFormState>({
    fullName: user?.fullName || "",
    phone: "",
    email: user?.email || "",
    dateOfBirth: "",
    gender: "male",
    address: "",
  });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await userApi.getProfile();
        const p = res?.patient;
        if (p) {
          setProfile({
            fullName: p.fullName ?? "",
            phone: p.phone ?? "",
            email: p.email ?? res?.email ?? "",
            dateOfBirth: p.dateOfBirth ? p.dateOfBirth.split("T")[0] : "",
            gender: p.gender ?? "male",
            address: p.address ?? "",
          });
        }
      } catch (error) {
        console.error("Lỗi khi lấy thông tin cá nhân:", error);
      }
    };
    fetchProfile();
  }, []);

  const updateProfileField = <K extends keyof UserProfileFormState>(
    field: K,
    value: UserProfileFormState[K],
  ) => {
    setProfile((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    setSaving(true);
    setSaveError("");
    setSaveSuccess(false);
    try {
      await userApi.updateProfile(profile);
      setIsEditing(false);
      setSaveSuccess(true);
      // Auto-hide success after 3 seconds
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } } };
      setSaveError(
        e.response?.data?.message || "Lưu thất bại. Vui lòng thử lại.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setSaveError("");
    setSaveSuccess(false);
  };

  return {
    user,
    profile,
    setProfile,
    isEditing,
    setIsEditing,
    updateProfileField,
    handleSave,
    handleCancel,
    saving,
    saveError,
    saveSuccess,
  };
}
