"use client";
import { useState } from "react";
import { UserCog, Plus, Lock, Unlock, Shield, Search, MoreHorizontal, CheckCircle, XCircle } from "lucide-react";

type Role = "ADMIN" | "STAFF" | "USER";
type TabType = "all" | "locked" | "staff";

const mockUsers = [
  { id: "1", name: "Nguyễn Văn Admin", email: "admin@pkent.vn", phone: "0901234567", role: "ADMIN" as Role, isActive: true, createdAt: "01/01/2024" },
  { id: "2", name: "Trần Thị Lễ Tân", email: "letan@pkent.vn", phone: "0912345678", role: "STAFF" as Role, isActive: true, createdAt: "15/02/2024" },
  { id: "3", name: "Lê Văn Nhân Viên", email: "nv@pkent.vn", phone: "0923456789", role: "STAFF" as Role, isActive: false, createdAt: "20/03/2024" },
  { id: "4", name: "Phạm Thị Người Dùng", email: "user@email.com", phone: "0934567890", role: "USER" as Role, isActive: true, createdAt: "05/04/2024" },
];

const roleColors: Record<Role, string> = {
  ADMIN: "bg-red-100 text-red-700",
  STAFF: "bg-blue-100 text-blue-700",
  USER: "bg-gray-100 text-gray-600",
};

const tabs: { key: TabType; label: string }[] = [
  { key: "all", label: "Tất cả" },
  { key: "staff", label: "Nhân viên & Admin" },
  { key: "locked", label: "Bị khóa" },
];

export default function AccountsPage() {
  const [activeTab, setActiveTab] = useState<TabType>("all");
  const [searchQ, setSearchQ] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);

  const filtered = mockUsers.filter((u) => {
    const matchSearch =
      !searchQ ||
      u.name.toLowerCase().includes(searchQ.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQ.toLowerCase()) ||
      u.phone.includes(searchQ);
    const matchTab =
      activeTab === "all" ||
      (activeTab === "locked" && !u.isActive) ||
      (activeTab === "staff" && (u.role === "STAFF" || u.role === "ADMIN"));
    return matchSearch && matchTab;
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
            <h1 className="text-xl font-bold text-gray-900">Quản lý Tài khoản</h1>
            <p className="text-sm text-gray-500">Quản lý user, phân quyền và khóa/mở tài khoản</p>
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
          { label: "Tổng tài khoản", value: mockUsers.length, color: "text-blue-600" },
          { label: "Đang hoạt động", value: mockUsers.filter((u) => u.isActive).length, color: "text-emerald-600" },
          { label: "Bị khóa", value: mockUsers.filter((u) => !u.isActive).length, color: "text-red-500" },
        ].map((s, i) => (
          <div key={i} className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Main Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
        {/* Tabs + Search */}
        <div className="flex items-center justify-between px-5 pt-4 pb-0 border-b border-gray-100">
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
                {t.key === "locked" && (
                  <span className="ml-1.5 bg-red-100 text-red-600 text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                    {mockUsers.filter((u) => !u.isActive).length}
                  </span>
                )}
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
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/50">
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">Tài khoản</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">Liên hệ</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">Role</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">Trạng thái</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">Ngày tạo</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {filtered.map((user) => (
                <tr key={user.id} className="border-b border-gray-50 hover:bg-blue-50/20 transition-colors">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-full flex items-center justify-center text-white font-bold text-xs shrink-0">
                        {user.name.charAt(0)}
                      </div>
                      <span className="text-sm font-medium text-gray-800">{user.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="text-sm text-gray-600">{user.email}</p>
                    <p className="text-xs text-gray-400">{user.phone}</p>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${roleColors[user.role]}`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className={`flex items-center gap-1.5 text-xs font-semibold ${user.isActive ? "text-emerald-600" : "text-red-500"}`}>
                      {user.isActive ? <CheckCircle className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                      {user.isActive ? "Hoạt động" : "Bị khóa"}
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-sm text-gray-400">{user.createdAt}</td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-1">
                      <button
                        title={user.isActive ? "Khóa tài khoản" : "Mở khóa"}
                        className={`p-1.5 rounded-lg transition-colors ${user.isActive ? "text-gray-400 hover:text-red-500 hover:bg-red-50" : "text-gray-400 hover:text-emerald-600 hover:bg-emerald-50"}`}
                      >
                        {user.isActive ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
                      </button>
                      <button title="Phân quyền" className="p-1.5 rounded-lg text-gray-400 hover:text-violet-600 hover:bg-violet-50 transition-colors">
                        <Shield className="w-4 h-4" />
                      </button>
                      <button className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors">
                        <MoreHorizontal className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-gray-400 text-sm">Không có tài khoản nào phù hợp</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Modal Placeholder */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center backdrop-blur-sm" onClick={() => setShowAddModal(false)}>
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md mx-4" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-lg font-bold text-gray-900 mb-4">Thêm tài khoản mới</h2>
            <div className="space-y-3">
              {["Họ tên", "Email", "Số điện thoại", "Mật khẩu"].map((label) => (
                <div key={label}>
                  <label className="block text-xs font-medium text-gray-600 mb-1">{label}</label>
                  <input type={label === "Mật khẩu" ? "password" : "text"} placeholder={`Nhập ${label.toLowerCase()}...`}
                    className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" />
                </div>
              ))}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Role</label>
                <select className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400">
                  <option value="USER">User</option>
                  <option value="STAFF">Staff (Nhân viên)</option>
                  <option value="ADMIN">Admin</option>
                </select>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowAddModal(false)} className="flex-1 py-2.5 border border-gray-200 text-gray-600 text-sm font-medium rounded-xl hover:bg-gray-50 transition-colors">Hủy</button>
              <button className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition-colors">Tạo tài khoản</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
