"use client";

import { useState } from "react";
import {
  User,
  Mail,
  Phone,
  MapPin,
  CalendarDays,
  ShieldCheck,
  HeartPulse,
  Camera,
  Edit2,
} from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";
import Image from "next/image";
import { ROUTES } from "@/routes/nav.routes";

export default function UserProfilePage() {
  const { user } = useAuthStore();
  const [isEditing, setIsEditing] = useState(false);

  return (
    <div className="space-y-6">
      {/* Cập nhật ảnh đại diện */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100 flex items-center gap-3">
          <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
            <User size={20} className="stroke-2" />
          </div>
          <h2 className="text-lg font-bold text-slate-800 tracking-tight">
            Cập nhật Avatar
          </h2>
        </div>
        <div className="p-6 flex flex-col sm:flex-row items-center gap-6">
          <div className="relative w-24 h-24 rounded-full border-4 border-slate-50 shadow-md shadow-slate-200/50 overflow-hidden shrink-0 group">
            {user?.avatarUrl ? (
              <Image
                src={user.avatarUrl}
                alt="Avatar"
                fill
                className="object-cover"
              />
            ) : (
              <Image
                src={ROUTES.DEFAULT_AVATAR}
                alt="Avatar Default"
                fill
                className="object-contain p-1 bg-slate-50"
              />
            )}
            <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer text-white backdrop-blur-[2px]">
              <Camera size={24} strokeWidth={1.5} />
            </div>
          </div>
          <div className="flex-1 text-center sm:text-left">
            <h3 className="text-[15px] font-semibold text-slate-800 mb-1">
              Ảnh hồ sơ của bạn
            </h3>
            <p className="text-sm text-slate-500 mb-4">
              Định dạng hỗ trợ: JPG, PNG. Kích thước tối đa 5MB.
            </p>
            <button className="px-5 py-2.5 border border-slate-200 text-slate-600 hover:text-blue-600 hover:border-blue-600 hover:bg-blue-50 transition-colors text-[14px] font-medium rounded-xl active:scale-95">
              Tải ảnh mới lên
            </button>
          </div>
        </div>
      </div>

      {/* Thông tin hồ sơ */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-emerald-50/30">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-100 text-emerald-600 rounded-lg">
              <HeartPulse size={20} className="stroke-2" />
            </div>
            <h1 className="text-lg font-bold text-slate-800 tracking-tight">
              Hồ sơ y tế cơ bản
            </h1>
          </div>
          {!isEditing && (
            <button
              onClick={(e) => {
                e.preventDefault();
                setIsEditing(true);
              }}
              className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors font-semibold text-[13px] rounded-xl active:scale-95 border border-blue-100"
            >
              <Edit2 size={16} strokeWidth={2.5} /> Chỉnh sửa thông tin
            </button>
          )}
        </div>
        <div className="p-6 md:p-8">
          <form className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
            <div className="space-y-2">
              <label className="text-[14px] font-medium text-slate-600">
                Họ và Tên
              </label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-blue-500 transition-colors">
                  <User size={18} strokeWidth={1.5} />
                </div>
                <input
                  disabled={!isEditing}
                  type="text"
                  defaultValue={user?.fullName || ""}
                  className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200/80 rounded-xl text-[15px] text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 hover:border-slate-300 transition-all shadow-sm disabled:bg-slate-50/50 disabled:border-transparent disabled:shadow-none disabled:text-slate-600 disabled:opacity-90 disabled:cursor-not-allowed"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[14px] font-medium text-slate-600">
                Mã Bệnh Nhân (PID)
              </label>
              <div className="relative overflow-hidden">
                <input
                  disabled
                  type="text"
                  defaultValue="BN-849302"
                  className="w-full px-5 py-3 bg-slate-100/80 border border-slate-200/50 rounded-xl text-[15px] font-medium text-slate-500 cursor-not-allowed opacity-80"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[14px] font-medium text-slate-600">
                Số Điện Thoại
              </label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-blue-500 transition-colors">
                  <Phone size={18} strokeWidth={1.5} />
                </div>
                <input
                  disabled={!isEditing}
                  type="tel"
                  defaultValue="0987123456"
                  className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200/80 rounded-xl text-[15px] text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 hover:border-slate-300 transition-all shadow-sm disabled:bg-slate-50/50 disabled:border-transparent disabled:shadow-none disabled:text-slate-600 disabled:opacity-90 disabled:cursor-not-allowed"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[14px] font-medium text-slate-600">
                Địa chỉ Email
              </label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-blue-500 transition-colors">
                  <Mail size={18} strokeWidth={1.5} />
                </div>
                <input
                  disabled={!isEditing}
                  type="email"
                  defaultValue={user?.email || ""}
                  className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200/80 rounded-xl text-[15px] text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 hover:border-slate-300 transition-all shadow-sm disabled:bg-slate-50/50 disabled:border-transparent disabled:shadow-none disabled:text-slate-600 disabled:opacity-90 disabled:cursor-not-allowed"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[14px] font-medium text-slate-600">
                Ngày sinh
              </label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-blue-500 transition-colors">
                  <CalendarDays size={18} strokeWidth={1.5} />
                </div>
                <input
                  disabled={!isEditing}
                  type="date"
                  defaultValue="1995-10-15"
                  className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200/80 rounded-xl text-[15px] text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 hover:border-slate-300 transition-all shadow-sm disabled:bg-slate-50/50 disabled:border-transparent disabled:shadow-none disabled:text-slate-600 disabled:opacity-90 disabled:cursor-not-allowed"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[14px] font-medium text-slate-600">
                Giới tính
              </label>
              <select
                disabled={!isEditing}
                className="w-full px-5 py-3 bg-slate-50 border border-slate-200/80 rounded-xl text-[15px] text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 hover:border-slate-300 transition-all appearance-none cursor-pointer shadow-sm disabled:bg-slate-50/50 disabled:border-transparent disabled:shadow-none disabled:text-slate-600 disabled:opacity-90 disabled:cursor-not-allowed"
              >
                <option value="male">Nam</option>
                <option value="female">Nữ</option>
                <option value="other">Khác</option>
              </select>
            </div>

            <div className="space-y-2 md:col-span-2">
              <label className="text-[14px] font-medium text-slate-600">
                Địa chỉ hiện tại
              </label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-blue-500 transition-colors">
                  <MapPin size={18} strokeWidth={1.5} />
                </div>
                <input
                  disabled={!isEditing}
                  type="text"
                  defaultValue="78 Giải Phóng, Phương Mai, Đống Đa, Hà Nội"
                  className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200/80 rounded-xl text-[15px] text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 hover:border-slate-300 transition-all shadow-sm disabled:bg-slate-50/50 disabled:border-transparent disabled:shadow-none disabled:text-slate-600 disabled:opacity-90 disabled:cursor-not-allowed"
                />
              </div>
            </div>

            {isEditing && (
              <div className="md:col-span-2 pt-6 mt-2 border-t border-slate-100 flex flex-col-reverse sm:flex-row items-center justify-end gap-3 sm:gap-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="w-full sm:w-auto px-6 py-2.5 font-medium text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors text-sm"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  onClick={(e) => {
                    e.preventDefault();
                    setIsEditing(false);
                  }}
                  className="w-full sm:w-auto px-8 py-2.5 font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-all active:scale-95 text-[15px] shadow-sm shadow-blue-600/20"
                >
                  Lưu hồ sơ
                </button>
              </div>
            )}
          </form>
        </div>
      </div>

      {/* Bảo mật thiết lập */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100 flex items-center gap-3">
          <div className="p-2 bg-amber-50 text-amber-500 rounded-lg">
            <ShieldCheck size={20} className="stroke-2" />
          </div>
          <h2 className="text-lg font-bold text-slate-800 tracking-tight">
            Bảo mật tài khoản
          </h2>
        </div>
        <div className="p-6 md:px-8 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div>
            <h3 className="text-[15px] font-semibold text-slate-800 mb-1">
              Mật khẩu đăng nhập
            </h3>
            <p className="text-[14px] text-slate-500">
              Bảo mật tài khoản của bạn bằng mật khẩu an toàn. Lần đổi cuối:{" "}
              <span className="text-amber-600 font-medium">2 tháng trước</span>.
            </p>
          </div>
          <button className="cursor-pointer px-6 py-2.5 bg-slate-900 border border-slate-900 hover:bg-white hover:text-slate-900 text-white text-[14px] font-medium rounded-xl transition-all active:scale-95 shrink-0 shadow-sm shadow-slate-900/10">
            Đổi mật khẩu
          </button>
        </div>
      </div>
    </div>
  );
}
