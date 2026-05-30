"use client";

import { useDoctorProfile } from "@/hooks/useDoctorProfile";
import { useAuthStore } from "@/store/useAuthStore";
import { Loader2, Info, Camera, Upload } from "lucide-react";
import { Toaster } from "react-hot-toast";
import { getMediaUrl } from "@/lib/utils";
import { Select } from "antd";

export default function DoctorProfilePage() {
  const { user } = useAuthStore();
  const {
    profile,
    editData,
    loading,
    saving,
    updateField,
    handleSave,
    handleFileChange,
    fileInputRef,
  } = useDoctorProfile();

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
        <p className="text-slate-500 font-medium tracking-wide">
          Đang tải hồ sơ...
        </p>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="p-8 text-center bg-white rounded-md border border-gray-200">
        <p className="text-gray-500">Không tìm thấy thông tin bác sĩ.</p>
      </div>
    );
  }

  const initials = profile.fullName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .substring(0, 2)
    .toUpperCase();

  return (
    <>
      <Toaster position="top-right" toastOptions={{ style: { zIndex: 999999 } }} />
      <div className="max-w-6xl mx-auto space-y-6 pb-12">
        {/* Container chính */}
      <div className="bg-white border border-gray-200 rounded-md overflow-hidden shadow-none">
        {/* Khối 1: Hiển thị thông tin (Hồ Sơ Bác Sĩ) */}
        <div className="p-8 border-b border-gray-200">
          <h1 className="text-2xl font-bold text-gray-900 mb-8">
            Hồ Sơ Bác Sĩ
          </h1>

          <div className="flex flex-col md:flex-row items-center md:items-start gap-12">
            {/* Cột trái: Avatar & Basic Info */}
            <div className="flex flex-col items-center gap-3 min-w-sm">
              <div className="w-50 h-50 rounded-full bg-gray-100 flex items-center justify-center border border-gray-200 text-gray-400 font-bold text-2xl overflow-hidden">
                {profile.avatarUrl ? (
                  <img
                    src={getMediaUrl(profile.avatarUrl)}
                    alt={profile.fullName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  initials
                )}
              </div>
              <div className="text-center">
                <h2 className="font-bold text-gray-800 text-lg">
                  {profile.fullName}
                </h2>
                <p className="text-[13px] text-gray-400 font-semibold uppercase tracking-wider">
                  {user?.role === "doctor" ? "Bác sĩ" : ""}
                </p>
              </div>
            </div>

            {/* Cột phải: Thông tin chi tiết (Box xám) */}
            <div className="flex-1 w-full bg-gray-50 border border-gray-200 p-5 space-y-2 rounded-sm">
              <div className="flex justify-between items-center text-sm border-b border-gray-100 pb-1.5">
                <span className="text-gray-500">Chức danh / Họ tên:</span>
                <span className="text-gray-700 font-semibold">
                  {profile.title} {profile.fullName}
                </span>
              </div>
              <div className="flex justify-between items-center text-sm border-b border-gray-100 pb-1.5">
                <span className="text-gray-500">Giới tính:</span>
                <span className="text-gray-700 font-semibold">
                  {profile.gender === "male"
                    ? "Nam"
                    : profile.gender === "female"
                      ? "Nữ"
                      : "Khác"}
                </span>
              </div>
              <div className="flex justify-between items-center text-sm border-b border-gray-100 pb-1.5">
                <span className="text-gray-500">Email:</span>
                <span className="text-gray-700 font-semibold">
                  {profile.email}
                </span>
              </div>
              <div className="flex justify-between items-center text-sm border-b border-gray-100 pb-1.5">
                <span className="text-gray-500">Số điện thoại:</span>
                <span className="text-gray-700 font-semibold">
                  {profile.phone}
                </span>
              </div>
              <div className="flex justify-between items-center text-sm border-b border-gray-100 pb-1.5">
                <span className="text-gray-500">Số CCHN:</span>
                <span className="text-gray-700 font-semibold font-mono">
                  {profile.licenseNumber || "--"}
                </span>
              </div>
              <div className="flex justify-between items-center text-sm border-b border-gray-100 pb-1.5">
                <span className="text-gray-500">Thâm niên / Trạng thái:</span>
                <span className="text-gray-700 font-semibold">
                  {profile.experienceYears || 0} năm /{" "}
                  {profile.isAcceptingPatients ? "Nhận bệnh" : "Tạm dừng"}
                </span>
              </div>
              <div className="flex justify-between items-start text-sm pt-0.5">
                <span className="text-gray-500">Bằng cấp:</span>
                <span className="text-gray-700 font-semibold text-right ">
                  {profile.qualification?.join(", ") || "Chưa cập nhật"}
                </span>
              </div>
            </div>
          </div>

          {/* Tiểu sử hiển thị riêng bên dưới */}
          <div className="mt-8 pt-6 border-t border-gray-100">
            <div className="flex items-center gap-2 mb-2">
              <Info className="w-4 h-4 text-gray-400" />
              <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">
                Tiểu sử Bác sĩ
              </span>
            </div>
            <p className="text-sm text-gray-600 leading-relaxed italic bg-gray-50/50 p-4 rounded-sm border border-gray-100">
              &quot;
              {profile.bio || "Bác sĩ chưa có tiểu sử giới thiệu bản thân."}
              &quot;
            </p>
          </div>
        </div>

        {/* Khối 2: Form chỉnh sửa (Chỉnh Sửa Thông Tin) */}
        <div className="p-8">
          <h2 className="text-lg font-bold text-gray-800 mb-6 uppercase tracking-tight">
            Chỉnh Sửa Thông Tin
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
            {/* Cột Trái */}
            <div className="space-y-4">
              <div className="flex gap-4">
                <div className="w-52">
                  <label className="block text-[13px] font-semibold text-gray-500 mb-1 uppercase tracking-wide">
                    Chức danh
                  </label>
                  <Select
                    value={editData.title || undefined}
                    onChange={(value) => updateField("title", value)}
                    placeholder="Chọn học hàm/vị"
                    className="w-full h-[38px] rounded-sm text-sm"
                  >
                    <Select.Option value="BS">BS (Bác sĩ)</Select.Option>
                    <Select.Option value="ThS.BS">
                      ThS.BS (Thạc sĩ Bác sĩ)
                    </Select.Option>
                    <Select.Option value="TS.BS">
                      TS.BS (Tiến sĩ Bác sĩ)
                    </Select.Option>
                    <Select.Option value="BS.CKI">
                      BS.CKI (Bác sĩ chuyên khoa I)
                    </Select.Option>
                    <Select.Option value="BS.CKII">
                      BS.CKII (Bác sĩ chuyên khoa II)
                    </Select.Option>
                    <Select.Option value="PGS.TS.BS">
                      PGS.TS.BS (Phó giáo sư Tiến sĩ Bác sĩ)
                    </Select.Option>
                    <Select.Option value="GS.TS.BS">
                      GS.TS.BS (Giáo sư Tiến sĩ Bác sĩ)
                    </Select.Option>
                  </Select>
                </div>
                <div className="flex-1">
                  <label className="block text-[13px] font-semibold text-gray-500 mb-1 uppercase tracking-wide">
                    Họ tên
                  </label>
                  <input
                    type="text"
                    value={editData.fullName || ""}
                    onChange={(e) => updateField("fullName", e.target.value)}
                    className="w-full border border-gray-300 rounded-sm px-3 py-2 text-sm outline-none focus:border-blue-500 font-semibold"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[13px] font-semibold text-gray-500 mb-1 uppercase tracking-wide">
                  Email
                </label>
                <input
                  type="email"
                  value={editData.email || ""}
                  onChange={(e) => updateField("email", e.target.value)}
                  className="w-full border border-gray-300 rounded-sm px-3 py-2 text-sm outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-[13px] font-semibold text-gray-500 mb-1 uppercase tracking-wide">
                  Giới tính
                </label>
                <select
                  value={editData.gender || "male"}
                  onChange={(e) =>
                    updateField(
                      "gender",
                      e.target.value as "male" | "female" | "other",
                    )
                  }
                  className="w-full border border-gray-300 rounded-sm px-3 py-2 text-sm outline-none focus:border-blue-500 bg-white"
                >
                  <option value="male">Nam</option>
                  <option value="female">Nữ</option>
                  <option value="other">Khác</option>
                </select>
              </div>

              {/* PHẦN CẬP NHẬT ẢNH ĐẠI DIỆN THÂN THIỆN HƠN */}
              <div className="">
                <label className="block text-[13px] font-semibold text-gray-500 mb-2 uppercase tracking-wide">
                  Ảnh đại diện
                </label>
                <div className="flex items-center gap-6 p-4 border border-gray-200 rounded-sm bg-gray-50/50">
                  <div className="relative group">
                    <div className="w-20 h-20 rounded-full border-2 border-white shadow-sm overflow-hidden bg-gray-200">
                      {editData.avatarUrl ? (
                        <img
                          src={getMediaUrl(editData.avatarUrl)}
                          alt="Preview"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400">
                          <Camera className="w-6 h-6" />
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex-1 space-y-2">
                    <p className="text-[11px] text-gray-400 font-medium italic">
                      Vui lòng chọn ảnh định dạng JPG, PNG. Dung lượng tối đa
                      2MB.
                    </p>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="flex items-center gap-2 px-4 py-1.5 bg-white border border-gray-300 text-gray-600 rounded-sm hover:bg-gray-50 hover:border-gray-400 transition-all text-xs font-bold"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      CHỌN ẢNH TỪ MÁY TÍNH
                    </button>
                    <input
                      type="file"
                      ref={fileInputRef}
                      className="hidden"
                      accept="image/*"
                      onChange={handleFileChange}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Cột Phải */}
            <div className="space-y-4">
              <div>
                <label className="block text-[13px] font-semibold text-gray-500 mb-1 uppercase tracking-wide">
                  Số điện thoại
                </label>
                <input
                  type="text"
                  value={editData.phone || ""}
                  onChange={(e) => updateField("phone", e.target.value)}
                  className="w-full border border-gray-300 rounded-sm px-3 py-2 text-sm outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-[13px] font-semibold text-gray-500 mb-1 uppercase tracking-wide">
                  Số CCHN
                </label>
                <input
                  type="text"
                  value={editData.licenseNumber || ""}
                  onChange={(e) => updateField("licenseNumber", e.target.value)}
                  placeholder="VD: 012345/BYT-CCHN"
                  className="w-full border border-gray-300 rounded-sm px-3 py-2 text-sm outline-none focus:border-blue-500 font-mono"
                />
              </div>
              <div>
                <label className="block text-[13px] font-semibold text-gray-500 mb-1 uppercase tracking-wide">
                  Ngày bắt đầu hành nghề
                </label>
                <input
                  type="date"
                  value={editData.practiceStartDate || ""}
                  onChange={(e) =>
                    updateField("practiceStartDate", e.target.value)
                  }
                  className="w-full border border-gray-300 rounded-sm px-3 py-2 text-sm outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-[13px] font-semibold text-gray-500 mb-1 uppercase tracking-wide">
                  Bằng cấp
                </label>
                <input
                  type="text"
                  value={editData.qualificationString || ""}
                  onChange={(e) =>
                    updateField("qualificationString", e.target.value)
                  }
                  placeholder="Thạc sĩ, Cử nhân..."
                  className="w-full border border-gray-300 rounded-sm px-3 py-2 text-sm outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div className="col-span-2">
              <label className="block text-[13px] font-semibold text-gray-500 mb-1 uppercase tracking-wide">
                Tiểu sử
              </label>
              <textarea
                rows={4}
                value={editData.bio || ""}
                onChange={(e) => updateField("bio", e.target.value)}
                placeholder="Giới thiệu về bạn..."
                className="w-full border border-gray-300 rounded-sm px-3 py-2 text-sm outline-none focus:border-blue-500 resize-none"
              />
            </div>
          </div>

          <div className="mt-8 pt-8 border-t border-gray-100 grid grid-cols-1 md:grid-cols-2 gap-5">
            <h2 className="text-lg col-span-2 font-bold text-gray-800 uppercase tracking-tight">
              Đổi mật khẩu
            </h2>
            <div>
              <label className="block text-[13px] font-semibold text-gray-500 mb-1 uppercase tracking-wide">
                Mật khẩu hiện tại
              </label>
              <input
                type="password"
                autoComplete="off"
                value={editData.currentPassword || ""}
                onChange={(e) => updateField("currentPassword", e.target.value)}
                placeholder="Để trống nếu không đổi"
                className="w-full border border-gray-300 rounded-sm px-3 py-2 text-sm outline-none focus:border-red-400"
              />
            </div>
            <div>
              <label className="block text-[13px] font-semibold text-gray-500 mb-1 uppercase tracking-wide">
                Mật khẩu mới
              </label>
              <input
                type="password"
                autoComplete="off"
                value={editData.newPassword || ""}
                onChange={(e) => updateField("newPassword", e.target.value)}
                placeholder="Để trống nếu không đổi"
                className="w-full border border-gray-300 rounded-sm px-3 py-2 text-sm outline-none focus:border-red-400"
              />
            </div>
          </div>

          {/* Nút hành động */}
          <div className="mt-10 flex justify-end">
            <button
              onClick={handleSave}
              disabled={saving}
              className="bg-slate-800 hover:bg-black text-white px-10 py-3 rounded-sm text-sm font-bold transition-all disabled:opacity-50 flex items-center gap-2 tracking-widest"
            >
              {saving && (
                <Loader2 className="w-4 h-4 animate-spin text-gray-400" />
              )}
              LƯU THÔNG TIN
            </button>
          </div>
        </div>
      </div>
      </div>
    </>
  );
}
