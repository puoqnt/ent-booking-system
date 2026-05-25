"use client";
import { useState, useEffect, useCallback } from "react";
import {
  UserCog,
  Plus,
  Lock,
  Unlock,
  Search,
  MoreHorizontal,
  CheckCircle,
  XCircle,
  Trash2,
  KeyRound,
  Pencil,
  Phone,
  UserCheck,
  AlertCircle,
  Eye,
  EyeOff,
} from "lucide-react";
import { useUsers } from "@/hooks/useUsers";
import { Role, User, CreateStaffDto, CreateDoctorDto } from "@/types/user";
import { UserRoleName, GenderType } from "@/types/enum";
import ChangePasswordModal from "@/components/ui/change-password-modal";
import { userApi } from "@/services/user.service";
import { toast } from "react-hot-toast";

type TabType = "all" | "locked" | "admin" | "doctor" | "staff" | "patient";

const tabs: { key: TabType; label: string }[] = [
  { key: "all", label: "Tất cả" },
  { key: "admin", label: "Admin" },
  { key: "doctor", label: "Bác sĩ" },
  { key: "staff", label: "Nhân viên" },
  { key: "patient", label: "Bệnh nhân" },
  { key: "locked", label: "Bị khóa" },
];

export default function AccountsPage() {
  const {
    users,
    roles,
    loading,
    toggleUserStatus,
    changeUserRole,
    updateUser,
    deleteUser,
    resetTarget,
    setResetTarget,
  } = useUsers();
  const [activeTab, setActiveTab] = useState<TabType>("all");
  const [searchQ, setSearchQ] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [editTarget, setEditTarget] = useState<{
    id: string;
    email: string;
    roleId: number;
    name: string;
  } | null>(null);

  // Helper để lấy thông tin hiển thị (từ các bảng quan hệ staff/doctor/patient)
  const getUserDisplayInfo = (user: User) => {
    const profile = user.staff || user.doctor || user.patient;
    return {
      name: profile?.fullName || "Chưa cập nhật",
      phone: profile?.phone || "N/A",
    };
  };

  const tabUsers = users.filter((u) => {
    if (activeTab === "all") return true;
    if (activeTab === "locked") return !u.isActive;
    if (activeTab === "patient") return u.role.name === "patient";
    if (activeTab === "admin") return u.role.name === "admin";
    if (activeTab === "doctor") return u.role.name === "doctor";
    if (activeTab === "staff") {
      return (
        u.role.name === "nurse" ||
        u.role.name === "pharmacist" ||
        u.role.name === "receptionist"
      );
    }
    return true;
  });

  const filtered = tabUsers.filter((u) => {
    const info = getUserDisplayInfo(u);
    return (
      !searchQ ||
      info.name.toLowerCase().includes(searchQ.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQ.toLowerCase()) ||
      info.phone.includes(searchQ)
    );
  });

  return (
    <div className="min-h-screen">
      {/* Page Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
            <UserCog className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">
              Quản lý Tài khoản
            </h1>
            <p className="text-sm text-gray-500">
              Quản lý user, phân quyền và khóa/mở tài khoản
            </p>
          </div>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" /> Thêm tài khoản
        </button>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          {
            label: `Tổng ${tabs.find((t) => t.key === activeTab)?.label.toLowerCase()}`,
            value: tabUsers.length,
            color: "text-blue-600",
          },
          {
            label: "Đang hoạt động",
            value: tabUsers.filter((u) => u.isActive).length,
            color: "text-emerald-600",
          },
          {
            label: "Bị khóa",
            value: tabUsers.filter((u) => !u.isActive).length,
            color: "text-red-500",
          },
        ].map((s, i) => (
          <div
            key={i}
            className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm"
          >
            <p className={`text-2xl font-bold ${s.color}`}>
              {loading ? "..." : s.value}
            </p>
            <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Main Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {/* Tabs + Search */}
        <div className="flex items-center justify-between px-5 pt-4 pb-0 border-b border-gray-100 bg-white">
          <div className="flex gap-1">
            {tabs.map((t) => (
              <button
                key={t.key}
                onClick={() => setActiveTab(t.key)}
                className={`px-4 py-2.5 text-sm font-medium rounded-t-lg border-b-2 transition-colors ${
                  activeTab === t.key
                    ? "border-blue-600 text-blue-600 bg-blue-50/50"
                    : "border-transparent text-gray-500 hover:text-gray-700"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2 pb-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
              <input
                type="text"
                placeholder="Tìm tên, email, SĐT..."
                value={searchQ}
                onChange={(e) => setSearchQ(e.target.value)}
                className="pl-8 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 w-52"
              />
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto relative min-h-[400px]">
          {loading && (
            <div className="absolute inset-0 bg-white/50 backdrop-blur-[1px] z-10 flex items-center justify-center">
              <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            </div>
          )}
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/50 text-left">
                <th className="px-5 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wide w-[250px]">
                  Tên người dùng
                </th>
                <th className="px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wide">
                  Email
                </th>
                <th className="px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wide">
                  Quyền hạn
                </th>
                <th className="px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wide">
                  Trạng thái
                </th>
                <th className="px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wide">
                  Ngày tạo
                </th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {filtered.map((user) => {
                const info = getUserDisplayInfo(user);

                const roleStyles: Record<UserRoleName, string> = {
                  admin: "bg-red-100 text-red-700",
                  doctor: "bg-purple-100 text-purple-700",
                  nurse: "bg-blue-100 text-blue-700",
                  pharmacist: "bg-green-100 text-green-700",
                  patient: "bg-gray-100 text-gray-600",
                  receptionist: "bg-orange-100 text-orange-700",
                };

                const roleLabels: Record<UserRoleName, string> = {
                  admin: "Quản trị viên",
                  doctor: "Bác sĩ",
                  nurse: "Y tá",
                  pharmacist: "Dược sĩ",
                  patient: "Bệnh nhân",
                  receptionist: "Lễ tân",
                };

                return (
                  <tr
                    key={user.id}
                    className="border-b border-gray-50 hover:bg-blue-50/20 transition-colors group"
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <div className="w-10 h-10 bg-blue-400 rounded-full flex items-center justify-center text-white font-bold text-xs shrink-0">
                          {info.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex flex-col min-w-0">
                          <span className="text-sm font-medium text-gray-900 truncate tracking-tight">
                            {info.name}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="text-sm font-medium text-gray-900 truncate tracking-tight">
                        {user.email}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="relative inline-flex items-center">
                        <select
                          value={user.role.id}
                          onChange={(e) =>
                            changeUserRole(user.id, parseInt(e.target.value))
                          }
                          className={`appearance-none text-[12px] font-bold px-3 py-1.5 rounded-lg outline-none focus:ring-2 focus:ring-offset-1 transition-all cursor-pointer pr-7 ${roleStyles[user.role.name as UserRoleName] || "bg-gray-100 text-gray-600"}`}
                        >
                          {roles.map((r) => (
                            <option
                              key={r.id}
                              value={r.id}
                              className="bg-white text-gray-900 font-normal"
                            >
                              {roleLabels[r.name as UserRoleName] || r.name}
                            </option>
                          ))}
                        </select>
                        <MoreHorizontal className="w-3 h-3 absolute right-2 pointer-events-none opacity-50" />
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div
                        className={`flex items-center gap-1.5 text-xs font-semibold ${user.isActive ? "text-emerald-600" : "text-red-500"}`}
                      >
                        {user.isActive ? (
                          <CheckCircle className="w-3.5 h-3.5" />
                        ) : (
                          <XCircle className="w-3.5 h-3.5" />
                        )}
                        {user.isActive ? "Hoạt động" : "Bị khóa"}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-gray-400">
                      {new Date(user.createdAt).toLocaleDateString("vi-VN")}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="flex items-center justify-end gap-1  transition-opacity">
                        <button
                          onClick={() =>
                            setEditTarget({
                              id: user.id,
                              email: user.email,
                              roleId: user.role.id,
                              name: info.name,
                            })
                          }
                          title="Chỉnh sửa tài khoản"
                          className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() =>
                            toggleUserStatus(user.id, user.isActive)
                          }
                          title={user.isActive ? "Khóa tài khoản" : "Mở khóa"}
                          className={`p-1.5 rounded-lg transition-colors ${user.isActive ? "text-gray-400 hover:text-red-500 hover:bg-red-50" : "text-gray-400 hover:text-emerald-600 hover:bg-emerald-50"}`}
                        >
                          {user.isActive ? (
                            <Lock className="w-4 h-4" />
                          ) : (
                            <Unlock className="w-4 h-4" />
                          )}
                        </button>
                        <button
                          onClick={() =>
                            setResetTarget({ id: user.id, name: info.name })
                          }
                          title="Đặt lại mật khẩu"
                          className="p-1.5 rounded-lg text-gray-400 hover:text-orange-600 hover:bg-orange-50 transition-colors"
                        >
                          <KeyRound className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => deleteUser(user.id, info.name)}
                          title="Xóa tài khoản"
                          className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {!loading && filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="text-center py-12 text-gray-400 text-sm italic"
                  >
                    Không có tài khoản nào phù hợp
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      {/* Smart Add Account Modal */}
      {showAddModal && (
        <AddAccountModal
          roles={roles}
          onClose={() => setShowAddModal(false)}
          onSuccess={() => {
            setShowAddModal(false);
            // refresh list
            window.location.reload();
          }}
        />
      )}

      {/* Edit Modal */}
      {editTarget && (
        <EditAccountModal
          roles={roles}
          target={editTarget}
          onClose={() => setEditTarget(null)}
          onSuccess={() => setEditTarget(null)}
          updateUser={updateUser}
        />
      )}

      {/* Reset Password Modal (Admin) */}
      <ChangePasswordModal
        isOpen={!!resetTarget}
        onClose={() => setResetTarget(null)}
        mode="admin"
        targetUserId={resetTarget?.id}
        targetUserName={resetTarget?.name}
      />
    </div>
  );
}

// AddAccountModal
interface AddAccountModalProps {
  roles: Role[];
  onClose: () => void;
  onSuccess: () => void;
}

const roleLabelsMap: Record<string, string> = {
  admin: "Quản trị viên",
  doctor: "Bác sĩ",
  nurse: "Y tá",
  pharmacist: "Dược sĩ",
  patient: "Bệnh nhân",
  receptionist: "Lễ tân",
};

function AddAccountModal({ roles, onClose, onSuccess }: AddAccountModalProps) {
  const [roleId, setRoleId] = useState<number>(
    roles.find((r) => r.name === "nurse")?.id || roles[0]?.id || 0
  );
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [gender, setGender] = useState<GenderType>("male");
  const [dateOfBirth, setDateOfBirth] = useState("");

  // Doctor specific
  const [licenseNumber, setLicenseNumber] = useState("");
  const [title, setTitle] = useState("");
  const [practiceStartDate, setPracticeStartDate] = useState("");

  // UI state
  const [showPw, setShowPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Lookup state
  const [lookupLoading, setLookupLoading] = useState(false);
  const [existingProfile, setExistingProfile] = useState<any | null>(null);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [createError, setCreateError] = useState<string | null>(null);

  const selectedRole = roles.find((r) => r.id === roleId);
  const isDoctor = selectedRole?.name === "doctor";
  const isPatient = selectedRole?.name === "patient";

  const isLocked = !!(existingProfile && existingProfile !== "not-found");
  const displayFullName = isLocked ? (existingProfile?.fullName ?? "") : fullName;

  const performLookup = useCallback(async (phoneVal: string, roleIdVal: number) => {
    if (phoneVal.length < 9) return;
    setLookupLoading(true);
    setLookupError(null);
    try {
      const data = await userApi.lookupProfile(phoneVal, roleIdVal);
      setExistingProfile(data);
      if (data) {
        setFullName(data.fullName);
      }
    } catch (err: any) {
      if (err?.response?.status === 404) {
        setExistingProfile("not-found");
      } else {
        setLookupError(err?.response?.data?.message ?? "Lỗi tra cứu SĐT");
      }
    } finally {
      setLookupLoading(false);
    }
  }, []);

  // Background lookup
  useEffect(() => {
    if (phone.length < 9) {
      setExistingProfile(null);
      setLookupError(null);
      return;
    }

    const timer = setTimeout(() => {
      performLookup(phone, roleId);
    }, 500);

    return () => clearTimeout(timer);
  }, [phone, roleId, performLookup]);

  const handleManualSearch = () => {
    performLookup(phone, roleId);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setCreateError("Mật khẩu xác nhận không khớp");
      return;
    }

    setIsSubmitting(true);
    setCreateError(null);

    const isLinkOnly = existingProfile && existingProfile !== "not-found" && !existingProfile.hasAccount;

    try {
      if (isLinkOnly) {
        // Luồng 1: Chỉ tạo tài khoản và tự động liên kết
        await userApi.createUser({
          phone,
          roleId,
          email,
          password,
        });
        toast.success("Tạo tài khoản và liên kết thành công!");
        onSuccess();
      } else {
        // Luồng 2: Tạo mới cả hồ sơ và tài khoản
        const roleName = selectedRole?.name;

        if (roleName === "doctor") {
          await userApi.createDoctor({
            fullName,
            phone,
            gender,
            email,
            licenseNumber: licenseNumber || undefined,
            title: title || undefined,
            practiceStartDate: practiceStartDate || undefined,
          });
          await userApi.createUser({
            phone,
            roleId,
            email,
            password,
          });
        } else if (roleName === "patient") {
          await userApi.createPatient({
            fullName,
            phone,
            gender,
            dateOfBirth,
            email,
          });
          await userApi.createUser({
            phone,
            roleId,
            email,
            password,
          });
        } else {
          // staff (nurse, pharmacist, receptionist, admin, etc.)
          await userApi.createStaff({
            fullName,
            phone,
            gender,
            email,
            password,
            roleId,
          });
        }

        toast.success("Tạo tài khoản và hồ sơ mới thành công!");
        onSuccess();
      }
    } catch (err: any) {
      console.error(err);
      setCreateError(err?.response?.data?.message ?? "Lỗi tạo tài khoản");
    } finally {
      setIsSubmitting(false);
    }
  };

  const isSubmitDisabled =
    isSubmitting ||
    lookupLoading ||
    (existingProfile && existingProfile !== "not-found" && existingProfile.hasAccount);

  return (
    <div
      className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl shadow-2xl p-6 w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto border border-white/50 bg-white/95 backdrop-blur-xl animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-lg font-extrabold text-gray-900 tracking-tight mb-4">
          Thêm tài khoản mới
        </h2>

        {/* Banner hiển thị trạng thái check */}
        {!lookupLoading && phone.length >= 9 && (
          <div className="mb-4 space-y-2 animate-in fade-in duration-200">
            {existingProfile && existingProfile !== "not-found" && existingProfile.hasAccount && (
              <div className="flex items-start gap-2.5 text-xs text-red-700 bg-red-50 border border-red-100 p-3.5 rounded-2xl">
                <XCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Số điện thoại đã có tài khoản</p>
                  <p className="text-red-600/90 mt-0.5">Số điện thoại này đã được cấp tài khoản cho vai trò đã chọn. Không thể tạo thêm.</p>
                </div>
              </div>
            )}

            {existingProfile && existingProfile !== "not-found" && !existingProfile.hasAccount && (
              <div className="flex items-start gap-2.5 text-xs text-emerald-700 bg-emerald-50 border border-emerald-100 p-3.5 rounded-2xl">
                <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Tìm thấy hồ sơ trùng khớp</p>
                  <p className="text-emerald-600/90 mt-0.5">Tìm thấy hồ sơ &ldquo;{existingProfile.fullName}&rdquo;. Tài khoản đăng nhập mới sẽ được tự động liên kết với hồ sơ này.</p>
                </div>
              </div>
            )}

            {existingProfile === "not-found" && (
              <div className="flex items-start gap-2.5 text-xs text-blue-700 bg-blue-50 border border-blue-100 p-3.5 rounded-2xl">
                <AlertCircle className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Tạo hồ sơ và tài khoản mới</p>
                  <p className="text-blue-600/90 mt-0.5">Số điện thoại này chưa có hồ sơ. Hệ thống sẽ tự động tạo mới hồ sơ kèm theo tài khoản.</p>
                </div>
              </div>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Row 1: Role & Phone */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                Quyền hạn (Role)
              </label>
              <select
                required
                value={roleId}
                onChange={(e) => {
                  setRoleId(Number(e.target.value));
                  setExistingProfile(null);
                }}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-blue-400 font-semibold"
              >
                {roles.map((r) => (
                  <option key={r.id} value={r.id}>
                    {roleLabelsMap[r.name] || r.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                Số điện thoại
              </label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <input
                    required
                    type="text"
                    placeholder="VD: 0912345678"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-blue-400"
                  />
                  {lookupLoading && (
                    <div className="absolute right-2.5 top-1/2 -translate-y-1/2">
                      <div className="w-3.5 h-3.5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={handleManualSearch}
                  disabled={phone.length < 9 || lookupLoading}
                  className="px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold rounded-lg transition-colors border border-gray-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1 shrink-0"
                >
                  <Search className="w-3.5 h-3.5" />
                  Tìm
                </button>
              </div>
            </div>
          </div>

          {/* Row 2: Email & Họ tên */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                Email đăng nhập
              </label>
              <input
                required
                type="email"
                placeholder="email@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-blue-400"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                Họ tên
              </label>
              <input
                required
                type="text"
                placeholder="Họ tên..."
                value={displayFullName}
                disabled={isLocked}
                onChange={(e) => setFullName(e.target.value)}
                className={`w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:border-blue-400 ${
                  isLocked ? "bg-gray-50 text-gray-500 cursor-not-allowed border-gray-200" : "border-gray-200"
                }`}
              />
            </div>
          </div>

          {/* Row 3: Password & Confirm Password */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                Mật khẩu
              </label>
              <div className="relative">
                <input
                  required
                  type={showPw ? "text" : "password"}
                  placeholder="Tối thiểu 6 ký tự"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3 py-2 pr-9 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-blue-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPw ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                Xác nhận mật khẩu
              </label>
              <div className="relative">
                <input
                  required
                  type={showConfirmPw ? "text" : "password"}
                  placeholder="Nhập lại mật khẩu"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className={`w-full px-3 py-2 pr-9 text-sm border rounded-lg focus:outline-none ${
                    confirmPassword && confirmPassword !== password
                      ? "border-red-300 focus:border-red-400"
                      : "border-gray-200 focus:border-blue-400"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPw(!showConfirmPw)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showConfirmPw ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          </div>
          {confirmPassword && confirmPassword !== password && (
            <p className="text-xs text-red-500 -mt-2">Mật khẩu xác nhận không khớp</p>
          )}

          {/* Row 4: Giới tính & Ngày sinh (Nếu là Bệnh nhân) */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                Giới tính
              </label>
              <select
                value={gender}
                disabled={isLocked}
                onChange={(e) => setGender(e.target.value as GenderType)}
                className={`w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:border-blue-400 ${
                  isLocked ? "bg-gray-50 text-gray-500 cursor-not-allowed border-gray-200" : "border-gray-200"
                }`}
              >
                <option value="male">Nam</option>
                <option value="female">Nữ</option>
                <option value="other">Khác</option>
              </select>
            </div>
            {isPatient && !isLocked && (
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">
                  Ngày sinh
                </label>
                <input
                  required
                  type="date"
                  value={dateOfBirth}
                  onChange={(e) => setDateOfBirth(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-blue-400"
                />
              </div>
            )}
          </div>

          {/* Các trường riêng cho Bác sĩ (chỉ hiện khi tạo mới và role là doctor) */}
          {isDoctor && !isLocked && (
            <div className="pt-3 mt-3 border-t border-dashed border-gray-200 space-y-3 animate-in fade-in duration-200">
              <p className="text-[10px] font-bold text-blue-600 uppercase tracking-wider italic">
                Thông tin bác sĩ bổ sung
              </p>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">
                    Số giấy phép
                  </label>
                  <input
                    type="text"
                    placeholder="Giấy phép hành nghề..."
                    value={licenseNumber}
                    onChange={(e) => setLicenseNumber(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-blue-100 bg-blue-50/10 rounded-lg focus:outline-none focus:border-blue-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">
                    Chức danh
                  </label>
                  <input
                    type="text"
                    placeholder="TS. BS / ThS. BS..."
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-blue-100 bg-blue-50/10 rounded-lg focus:outline-none focus:border-blue-400"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">
                  Ngày bắt đầu hành nghề
                </label>
                <input
                  type="date"
                  value={practiceStartDate}
                  onChange={(e) => setPracticeStartDate(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-blue-100 bg-blue-50/10 rounded-lg focus:outline-none focus:border-blue-400"
                />
              </div>
            </div>
          )}

          {/* Lỗi */}
          {lookupError && (
            <div className="flex items-center gap-2 text-xs text-red-600 bg-red-50 px-3 py-2 rounded-lg">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              {lookupError}
            </div>
          )}

          {createError && (
            <div className="flex items-center gap-2 text-xs text-red-600 bg-red-50 px-3 py-2 rounded-lg">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              {createError}
            </div>
          )}

          {/* Nút bấm */}
          <div className="flex gap-3 mt-6">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 border border-gray-200 text-gray-600 text-sm font-medium rounded-xl hover:bg-gray-50 transition-colors"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={isSubmitDisabled}
              className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition-colors disabled:opacity-50 hover:-translate-y-0.5 active:translate-y-0 duration-200 shadow-sm font-semibold"
              style={{
                background: isSubmitDisabled ? "#d1d5db" : "linear-gradient(to right, var(--color-blue-600, #2563eb), var(--color-sky-500, #0ea5e9))"
              }}
            >
              {isSubmitting ? "Đang tạo..." : "Tạo tài khoản"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}


//EditAccountModal
interface EditAccountModalProps {
  roles: Role[];
  target: { id: string; email: string; roleId: number; name: string };
  onClose: () => void;
  onSuccess: () => void;
  updateUser: (
    id: string,
    data: { email?: string; roleId?: number; fullName?: string },
  ) => Promise<{ success: boolean }>;
}

function EditAccountModal({
  roles,
  target,
  onClose,
  onSuccess,
  updateUser,
}: EditAccountModalProps) {
  const roleLabels: Record<string, string> = {
    admin: "Quản trị viên",
    doctor: "Bác sĩ",
    nurse: "Y tá",
    pharmacist: "Dược sĩ",
    receptionist: "Lễ tân",
    patient: "Bệnh nhân",
  };

  const [formData, setFormData] = useState({
    email: target.email,
    roleId: target.roleId,
    fullName: target.name,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const res = await updateUser(target.id, {
      email: formData.email !== target.email ? formData.email : undefined,
      roleId: formData.roleId !== target.roleId ? formData.roleId : undefined,
      fullName: formData.fullName !== target.name ? formData.fullName : undefined,
    });
    setIsSubmitting(false);
    if (res.success) onSuccess();
  };

  return (
    <div
      className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm mx-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center gap-3 mb-5">
          <div className="w-9 h-9 rounded-xl bg-blue-100 flex items-center justify-center">
            <Pencil className="w-4 h-4 text-blue-600" />
          </div>
          <div>
            <h2 className="text-base font-bold text-gray-900">
              Chỉnh sửa tài khoản
            </h2>
            <p className="text-xs text-gray-400">{target.name}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Họ tên */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Họ tên người dùng
            </label>
            <input
              required
              type="text"
              value={formData.fullName}
              onChange={(e) =>
                setFormData({ ...formData, fullName: e.target.value })
              }
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400"
            />
          </div>

          {/* Email */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Email
            </label>
            <input
              required
              type="email"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400"
            />
          </div>

          {/* Role */}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Quyền hạn (Role)
            </label>
            <select
              value={formData.roleId}
              onChange={(e) =>
                setFormData({ ...formData, roleId: parseInt(e.target.value) })
              }
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 font-medium"
            >
              {roles.map((r) => (
                <option key={r.id} value={r.id}>
                  {roleLabels[r.name] || r.name}
                </option>
              ))}
            </select>
            <p className="text-[10px] text-amber-600 mt-1">
              ⚠ Đổi role có thể ảnh hưởng đến quyền truy cập của tài khoản.
            </p>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 border border-gray-200 text-gray-600 text-sm font-medium rounded-xl hover:bg-gray-50 transition-colors"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition-colors disabled:opacity-50"
            >
              {isSubmitting ? "Đang lưu..." : "Lưu thay đổi"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
