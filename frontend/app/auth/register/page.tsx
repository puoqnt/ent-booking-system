"use client";

import Link from "next/link";
import { useState } from "react";
import { Eye, EyeOff, Mail, Lock, User, UserPlus } from "lucide-react";
import { ROUTES } from "@/routes/nav.routes";

export default function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Tạo tài khoản</h2>
        <p className="text-sm text-gray-400 mt-1">
          Điền thông tin bên dưới để đăng ký
        </p>
      </div>

      {/* Form */}
      <form className="space-y-4">
        {/* Email */}
        <div className="space-y-1">
          <label className="text-sm font-medium text-gray-600">Email</label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="email"
              placeholder="example@email.com"
              className="w-full pl-10 pr-4 py-2.5 text-sm border border-gray-200 rounded-lg outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition"
            />
          </div>
        </div>

        {/* Họ tên */}
        <div className="space-y-1">
          <label className="text-sm font-medium text-gray-600">Họ và tên</label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Nguyễn Văn A"
              className="w-full pl-10 pr-4 py-2.5 text-sm border border-gray-200 rounded-lg outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition"
            />
          </div>
        </div>

        {/* Ngày sinh + Giới tính (2 cột) */}
        <div className="grid grid-cols-2 gap-3">
          {/* Ngày sinh */}
          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-600">
              Ngày sinh
            </label>
            <input
              type="date"
              className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-lg outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition text-gray-600"
            />
          </div>

          {/* Giới tính */}
          <div className="space-y-1">
            <label className="text-sm font-medium text-gray-600">
              Giới tính
            </label>
            <select className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-lg outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition text-gray-600 bg-white">
              <option value="">Chọn...</option>
              <option value="M">Nam</option>
              <option value="F">Nữ</option>
              <option value="other">Khác</option>
            </select>
          </div>
        </div>

        {/* Mật khẩu */}
        <div className="space-y-1">
          <label className="text-sm font-medium text-gray-600">Mật khẩu</label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Tối thiểu 8 ký tự"
              className="w-full pl-10 pr-10 py-2.5 text-sm border border-gray-200 rounded-lg outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          className="w-full flex items-center justify-center gap-2 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors duration-200 mt-2"
        >
          <UserPlus className="w-4 h-4" />
          Tạo tài khoản
        </button>
      </form>

      {/* Login link */}
      <p className="text-center text-sm text-gray-500">
        Đã có tài khoản?{" "}
        <Link
          href={ROUTES.LOGIN}
          className="text-blue-600 font-semibold hover:underline"
        >
          Đăng nhập
        </Link>
      </p>
    </div>
  );
}
