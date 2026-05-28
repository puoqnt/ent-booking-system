import { useState, useEffect } from "react";
import { useAuthStore } from "@/store/useAuthStore";
import { userApi } from "@/services/user.service";
import type { UserProfileFormState } from "@/types/user";

export function useProfile() {
  const { user, setAuth } = useAuthStore();
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [profile, setProfile] = useState<UserProfileFormState>({
    fullName: user?.fullName || "",
    phone: "",
    email: user?.email || "",
    dateOfBirth: "",
    gender: "male",
    address: "",
    avatarUrl: user?.avatarUrl || "",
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
            avatarUrl: p.avatarUrl ?? "",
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
      const res = await userApi.updateProfile(profile);
      setIsEditing(false);
      setSaveSuccess(true);
      if (user && res && res.data) {
        setAuth({
          ...user,
          fullName: res.data.fullName || user.fullName,
          email: res.data.email || user.email,
          avatarUrl: res.data.avatarUrl || user.avatarUrl,
        });
      }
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

  const handleAvatarUpload = async (file: File) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      alert("Kích thước ảnh không được vượt quá 5MB");
      return;
    }

    setUploadingAvatar(true);
    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => resolve(e.target?.result as string);
        reader.onerror = (e) => reject(e);
        reader.readAsDataURL(file);
      });

      const res = await userApi.updateProfile({
        ...profile,
        avatarUrl: base64,
      });

      if (res && res.data) {
        setProfile((prev) => ({ ...prev, avatarUrl: res.data.avatarUrl }));
        if (user) {
          setAuth({
            ...user,
            avatarUrl: res.data.avatarUrl,
          });
        }
      }
    } catch (error) {
      console.error("Lỗi khi tải ảnh đại diện lên:", error);
    } finally {
      setUploadingAvatar(false);
    }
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
    uploadingAvatar,
    handleAvatarUpload,
  };
}
