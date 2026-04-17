import { useState, useCallback } from "react";
import { userApi } from "@/services/user.service";

export type ChangePasswordMode = "user" | "admin";

interface FormState {
  oldPassword: string;
  newPassword: string;
  confirmPassword: string;
}

interface UseChangePasswordOptions {
  mode: ChangePasswordMode;
  /** Chỉ dùng khi mode = "admin" */
  targetUserId?: string;
  onSuccess?: () => void;
}

/**
 * Hook quản lý luồng Đổi mật khẩu (user tự đổi) & Reset mật khẩu (Admin đổi hộ).
 * Validation phía Client trước khi gọi API.
 */
export function useChangePassword({ mode, targetUserId, onSuccess }: UseChangePasswordOptions) {
  const [form, setForm] = useState<FormState>({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState<Partial<FormState>>({});
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState("");
  const [success, setSuccess] = useState(false);

  const setField = useCallback((field: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    // Xóa lỗi của trường khi user nhập lại
    setErrors((prev) => ({ ...prev, [field]: undefined }));
    setApiError("");
  }, []);

  const validate = useCallback((): boolean => {
    const newErrors: Partial<FormState> = {};

    if (mode === "user") {
      if (!form.oldPassword.trim()) {
        newErrors.oldPassword = "Vui lòng nhập mật khẩu hiện tại";
      }
    }

    if (!form.newPassword || form.newPassword.length < 6) {
      newErrors.newPassword = "Mật khẩu mới phải có ít nhất 6 ký tự";
    }

    if (!form.confirmPassword) {
      newErrors.confirmPassword = "Vui lòng xác nhận mật khẩu mới";
    } else if (form.newPassword !== form.confirmPassword) {
      newErrors.confirmPassword = "Mật khẩu xác nhận không khớp";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [form, mode]);

  const handleSubmit = useCallback(async () => {
    if (!validate()) return;

    setSubmitting(true);
    setApiError("");

    try {
      if (mode === "user") {
        await userApi.changePassword(form.oldPassword, form.newPassword);
      } else {
        if (!targetUserId) throw new Error("Thiếu ID người dùng mục tiêu");
        await userApi.resetPassword(targetUserId, form.newPassword);
      }

      setSuccess(true);
      onSuccess?.();
    } catch {
      // Generic Error — không lộ chi tiết backend ra UI
      setApiError("Đổi mật khẩu thất bại, vui lòng kiểm tra lại.");
    } finally {
      setSubmitting(false);
    }
  }, [validate, mode, form, targetUserId, onSuccess]);

  const reset = useCallback(() => {
    setForm({ oldPassword: "", newPassword: "", confirmPassword: "" });
    setErrors({});
    setApiError("");
    setSuccess(false);
  }, []);

  return {
    form,
    errors,
    submitting,
    apiError,
    success,
    setField,
    handleSubmit,
    reset,
  };
}
