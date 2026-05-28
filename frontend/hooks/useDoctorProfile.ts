import { useState, useEffect, useRef } from "react";
import { useAuthStore } from "@/store/useAuthStore";
import { doctorApi } from "@/services/doctor.service";
import { userApi } from "@/services/user.service";
import type { Doctor, DoctorEditData } from "@/types/doctor";
import { toast } from "react-hot-toast";

export function useDoctorProfile() {
  const { user, setAuth } = useAuthStore();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState<Doctor | null>(null);
  const [editData, setEditData] = useState<DoctorEditData>({});
  const [isEditing, setIsEditing] = useState(false);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const data = await doctorApi.getMyProfile();
      setProfile(data);

      setEditData({
        ...data,
        practiceStartDate: data.practiceStartDate
          ? data.practiceStartDate.split("T")[0]
          : "",
        qualificationString: data.qualification?.join(", ") || "",
      });
    } catch (error) {
      console.error("Lỗi khi lấy thông tin bác sĩ:", error);
      toast.error("Không thể tải thông tin hồ sơ");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, [user?.doctorId]);

  const updateField = <K extends keyof DoctorEditData>(
    field: K,
    value: DoctorEditData[K],
  ) => {
    setEditData((prev) => ({ ...prev, [field]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      toast.error("Kích thước ảnh không được vượt quá 2MB");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      updateField("avatarUrl", base64String);
      toast.success("Đã chọn ảnh mới (Chưa lưu)");
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const {
        newPassword,
        currentPassword,
        qualificationString,
        experienceYears,
        ...cleanData
      } = editData;

      const qualification = qualificationString
        ? qualificationString
            .split(",")
            .map((s) => s.trim())
            .filter((s) => s !== "")
        : [];

      // const payload = {
      //   ...cleanData,
      //   qualification,
      //   practiceStartDate: cleanData.practiceStartDate
      //     ? new Date(cleanData.practiceStartDate).toISOString()
      //     : null,
      // };

      const payload = {
        fullName: editData.fullName,
        title: editData.title,
        gender: editData.gender,
        phone: editData.phone,
        email: editData.email,
        bio: editData.bio,
        licenseNumber: editData.licenseNumber,
        qualification,
        practiceStartDate: cleanData.practiceStartDate
          ? new Date(cleanData.practiceStartDate).toISOString()
          : null,
        avatarUrl: editData.avatarUrl,
      };

      if (editData.qualificationString) {
        payload.qualification = editData.qualificationString
          .split(",")
          .map((s) => s.trim())
          .filter((s) => s !== "");
      }
      if (editData.practiceStartDate) {
        payload.practiceStartDate = new Date(
          editData.practiceStartDate,
        ).toISOString();
      }

      const updated = await doctorApi.updateMyProfile(
        payload as Partial<Doctor>,
      );

      if (newPassword && currentPassword) {
        await userApi.changePassword(currentPassword, newPassword);
        toast.success("Cập nhật thông tin và mật khẩu thành công!");
      } else if (newPassword && !currentPassword) {
        toast.error("Vui lòng nhập mật khẩu hiện tại để đổi mật khẩu mới");
        setSaving(false);
        return;
      } else {
        toast.success("Cập nhật hồ sơ thành công!");
      }

      setProfile(updated);
      if (user) {
        setAuth({
          ...user,
          fullName: updated.fullName,
          avatarUrl: updated.avatarUrl || user.avatarUrl,
        });
      }
      setEditData({
        ...updated,
        practiceStartDate: updated.practiceStartDate
          ? updated.practiceStartDate.split("T")[0]
          : "",
        qualificationString: updated.qualification?.join(", ") || "",
      });
      setIsEditing(false);
    } catch (error) {
      console.error("Lỗi khi cập nhật hồ sơ:", error);
      toast.error("Lưu thất bại. Vui lòng thử lại.");
    } finally {
      setSaving(false);
    }
  };

  const cancelEdit = () => {
    if (profile) {
      setEditData({
        ...profile,
        practiceStartDate: profile.practiceStartDate
          ? profile.practiceStartDate.split("T")[0]
          : "",
        qualificationString: profile.qualification?.join(", ") || "",
      });
    }
    setIsEditing(false);
  };

  return {
    profile,
    editData,
    loading,
    saving,
    isEditing,
    setIsEditing,
    updateField,
    handleSave,
    cancelEdit,
    handleFileChange,
    fileInputRef,
    refresh: fetchProfile,
  };
}
