"use client";

import React, { useEffect, useRef } from "react";
import {
  X,
  Lock,
  Eye,
  EyeOff,
  ShieldCheck,
  Loader2,
  CheckCircle2,
  KeyRound,
} from "lucide-react";
import { useChangePassword } from "@/hooks/useChangePassword";
import type { ChangePasswordMode } from "@/types/enum";

interface ChangePasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: ChangePasswordMode;
  /** Chỉ cần khi mode = "admin" */
  targetUserId?: string;
  /** Tên hiển thị của người dùng (dùng cho tiêu đề khi Admin đổi hộ) */
  targetUserName?: string;
}

/**
 * Modal Đổi mật khẩu / Reset mật khẩu.
 * - mode="user":  3 inputs (oldPassword, newPassword, confirmPassword)
 * - mode="admin": 2 inputs (newPassword, confirmPassword)
 */
export default function ChangePasswordModal({
  isOpen,
  onClose,
  mode,
  targetUserId,
  targetUserName,
}: ChangePasswordModalProps) {
  const {
    form,
    errors,
    submitting,
    apiError,
    success,
    setField,
    handleSubmit,
    reset,
  } = useChangePassword({
    mode,
    targetUserId,
    onSuccess: () => {
      // Tự đóng sau 1.5s khi thành công
      setTimeout(() => {
        handleClose();
      }, 1500);
    },
  });

  const [showOld, setShowOld] = React.useState(false);
  const [showNew, setShowNew] = React.useState(false);
  const [showConfirm, setShowConfirm] = React.useState(false);
  const firstInputRef = useRef<HTMLInputElement>(null);

  // Focus input đầu tiên khi mở modal
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => firstInputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  // Đóng bằng phím Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose();
    };
    if (isOpen) window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const handleClose = () => {
    reset();
    setShowOld(false);
    setShowNew(false);
    setShowConfirm(false);
    onClose();
  };

  if (!isOpen) return null;

  const isAdminMode = mode === "admin";
  const title = isAdminMode
    ? `Đặt lại mật khẩu${targetUserName ? ` cho "${targetUserName}"` : ""}`
    : "Đổi mật khẩu";

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200"
        onClick={(e) => {
          if (e.target === e.currentTarget) handleClose();
        }}
      >
        {/* Modal Card */}
        <div className="bg-white rounded-3xl shadow-2xl shadow-slate-900/20 border border-white/50 w-full max-w-md animate-in zoom-in-95 slide-in-from-bottom-4 duration-300">
          {/* Header */}
          <div className="flex items-center justify-between px-6 pt-6 pb-5 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className={`p-2.5 rounded-xl ${isAdminMode ? "bg-orange-50 text-orange-600" : "bg-blue-50 text-blue-600"}`}>
                <KeyRound size={20} strokeWidth={2} />
              </div>
              <h2 className="text-lg font-bold text-slate-800 tracking-tight">
                {title}
              </h2>
            </div>
            <button
              onClick={handleClose}
              className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-all active:scale-95"
            >
              <X size={20} />
            </button>
          </div>

          {/* Nội dung */}
          <div className="px-6 py-6 space-y-4">
            {/* Trạng thái thành công */}
            {success && (
              <div className="flex items-center gap-3 px-4 py-3 bg-emerald-50 border border-emerald-100 text-emerald-700 rounded-xl text-[14px] font-medium animate-in fade-in zoom-in duration-300">
                <CheckCircle2 size={18} className="shrink-0 text-emerald-500" />
                {isAdminMode
                  ? "Đặt lại mật khẩu thành công!"
                  : "Đổi mật khẩu thành công!"}
              </div>
            )}

            {/* Lỗi API (Generic) */}
            {apiError && (
              <div className="px-4 py-3 bg-red-50 border border-red-100 text-red-600 rounded-xl text-[14px] font-medium">
                {apiError}
              </div>
            )}

            {!success && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSubmit();
                }}
                className="space-y-4"
              >
                {/* Mật khẩu CŨ — chỉ hiển thị ở mode user */}
                {!isAdminMode && (
                  <div className="space-y-1.5">
                    <label className="text-[13.5px] font-medium text-slate-600">
                      Mật khẩu hiện tại{" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-blue-500 transition-colors">
                        <Lock size={17} strokeWidth={1.75} />
                      </div>
                      <input
                        ref={firstInputRef}
                        type={showOld ? "text" : "password"}
                        value={form.oldPassword}
                        onChange={(e) => setField("oldPassword", e.target.value)}
                        placeholder="Nhập mật khẩu hiện tại"
                        className={`w-full pl-10 pr-11 py-3 bg-slate-50 border rounded-xl text-[15px] text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all shadow-sm ${errors.oldPassword ? "border-red-400 bg-red-50/30" : "border-slate-200 hover:border-slate-300"}`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowOld((v) => !v)}
                        className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
                      >
                        {showOld ? <EyeOff size={17} /> : <Eye size={17} />}
                      </button>
                    </div>
                    {errors.oldPassword && (
                      <p className="text-red-500 text-[12.5px] font-medium flex items-center gap-1">
                        ⚠️ {errors.oldPassword}
                      </p>
                    )}
                  </div>
                )}

                {/* Admin mode: focus vào input đầu tiên */}
                {/* Mật khẩu MỚI */}
                <div className="space-y-1.5">
                  <label className="text-[13.5px] font-medium text-slate-600">
                    Mật khẩu mới <span className="text-red-500">*</span>
                  </label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-blue-500 transition-colors">
                      <ShieldCheck size={17} strokeWidth={1.75} />
                    </div>
                    <input
                      ref={isAdminMode ? firstInputRef : undefined}
                      type={showNew ? "text" : "password"}
                      value={form.newPassword}
                      onChange={(e) => setField("newPassword", e.target.value)}
                      placeholder="Tối thiểu 6 ký tự"
                      className={`w-full pl-10 pr-11 py-3 bg-slate-50 border rounded-xl text-[15px] text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all shadow-sm ${errors.newPassword ? "border-red-400 bg-red-50/30" : "border-slate-200 hover:border-slate-300"}`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowNew((v) => !v)}
                      className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
                    >
                      {showNew ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                  {errors.newPassword && (
                    <p className="text-red-500 text-[12.5px] font-medium flex items-center gap-1">
                      ⚠️ {errors.newPassword}
                    </p>
                  )}
                </div>

                {/* Xác nhận mật khẩu mới */}
                <div className="space-y-1.5">
                  <label className="text-[13.5px] font-medium text-slate-600">
                    Xác nhận mật khẩu mới{" "}
                    <span className="text-red-500">*</span>
                  </label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-blue-500 transition-colors">
                      <ShieldCheck size={17} strokeWidth={1.75} />
                    </div>
                    <input
                      type={showConfirm ? "text" : "password"}
                      value={form.confirmPassword}
                      onChange={(e) =>
                        setField("confirmPassword", e.target.value)
                      }
                      placeholder="Nhập lại mật khẩu mới"
                      className={`w-full pl-10 pr-11 py-3 bg-slate-50 border rounded-xl text-[15px] text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all shadow-sm ${errors.confirmPassword ? "border-red-400 bg-red-50/30" : "border-slate-200 hover:border-slate-300"}`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirm((v) => !v)}
                      className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
                    >
                      {showConfirm ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                  {errors.confirmPassword && (
                    <p className="text-red-500 text-[12.5px] font-medium flex items-center gap-1">
                      ⚠️ {errors.confirmPassword}
                    </p>
                  )}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleClose}
                    disabled={submitting}
                    className="flex-1 px-6 py-3 border border-slate-200 text-slate-600 font-medium rounded-xl hover:bg-slate-50 hover:border-slate-300 transition-all active:scale-95 text-[14.5px] disabled:opacity-50"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className={`flex-1 flex items-center justify-center gap-2 px-6 py-3 text-white font-semibold rounded-xl transition-all active:scale-95 text-[14.5px] shadow-sm disabled:opacity-60 disabled:cursor-not-allowed ${isAdminMode ? "bg-orange-500 hover:bg-orange-600 shadow-orange-500/20" : "bg-blue-600 hover:bg-blue-700 shadow-blue-600/20"}`}
                  >
                    {submitting ? (
                      <>
                        <Loader2 size={16} className="animate-spin" /> Đang xử lý...
                      </>
                    ) : isAdminMode ? (
                      "Đặt lại mật khẩu"
                    ) : (
                      "Xác nhận đổi mật khẩu"
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
