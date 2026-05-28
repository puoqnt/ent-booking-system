"use client";
import { useState } from "react";
import {
  Users2,
  Search,
  Plus,
  Edit2,
  Trash2,
  UserCheck,
  UserX,
  Phone,
  Loader2,
} from "lucide-react";
import { message, Modal, Form, Input, Select, Popconfirm } from "antd";
import { Staff } from "@/types/staff";
import { useStaff } from "@/hooks/use-staff";
import { getMediaUrl } from "@/lib/utils";

const genderLabel = (g: string | null) => {
  if (g === "male") return "Nam";
  if (g === "female") return "Nữ";
  if (g === "other") return "Khác";
  return "—";
};

const roleNameMap: Record<string, string> = {
  admin: "Quản trị viên",
  doctor: "Bác sĩ",
  nurse: "Y tá",
  pharmacist: "Dược sĩ",
  patient: "Bệnh nhân",
  receptionist: "Lễ tân",
};

export default function StaffPage() {
  const { staffList, loading, error, createStaff, updateStaff, deleteStaff } = useStaff();
  const [searchQ, setSearchQ] = useState("");
  const [editingStaff, setEditingStaff] = useState<Staff | null>(null);
  const [isAdding, setIsAdding] = useState(false);

  const filtered = staffList.filter((s) =>
    !searchQ ||
    s.fullName.toLowerCase().includes(searchQ.toLowerCase()) ||
    s.phone.includes(searchQ) ||
    (s.position ?? "").toLowerCase().includes(searchQ.toLowerCase())
  );

  const hasAccount = staffList.filter((s) => s.user !== null).length;
  const noAccount = staffList.filter((s) => s.user === null).length;

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
            <Users2 className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Quản lý Nhân viên</h1>
            <p className="text-sm text-gray-500">Danh sách nhân viên, vị trí & liên kết tài khoản</p>
          </div>
        </div>
        <button
          onClick={() => setIsAdding(true)}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" /> Thêm nhân viên
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: "Tổng nhân viên", value: staffList.length, color: "text-blue-600" },
          { label: "Đã có tài khoản", value: hasAccount, color: "text-emerald-600" },
          { label: "Chưa có tài khoản", value: noAccount, color: "text-amber-500" },
        ].map((s, i) => (
          <div key={i} className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
            <p className={`text-2xl font-bold ${s.color}`}>
              {loading ? <Loader2 className="w-5 h-5 animate-spin mt-1" /> : s.value}
            </p>
            <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden relative">
        {loading && (
          <div className="absolute inset-0 bg-white/50 backdrop-blur-sm z-10 flex items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          </div>
        )}

        {/* Search bar */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100">
          <p className="text-sm font-semibold text-gray-700">
            {filtered.length} nhân viên
          </p>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
            <input
              type="text"
              placeholder="Tìm tên, SĐT, vị trí..."
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
              className="pl-8 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 w-56"
            />
          </div>
        </div>

        {error && (
          <div className="p-8 text-center text-red-500 text-sm">{error}</div>
        )}

        {!error && (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-gray-50/50 border-b border-gray-100">
                  <th className="px-5 py-3 text-xs font-bold text-gray-400 uppercase tracking-wide">Nhân viên</th>
                  <th className="px-5 py-3 text-xs font-bold text-gray-400 uppercase tracking-wide">SĐT</th>
                  <th className="px-5 py-3 text-xs font-bold text-gray-400 uppercase tracking-wide">Giới tính</th>
                  <th className="px-5 py-3 text-xs font-bold text-gray-400 uppercase tracking-wide">Vị trí</th>
                  <th className="px-5 py-3 text-xs font-bold text-gray-400 uppercase tracking-wide">Tài khoản</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map((staff) => (
                  <tr key={staff.id} className="hover:bg-blue-50/20 transition-colors">
                    {/* Name + avatar */}
                    <td className="px-5 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-blue-400 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0 overflow-hidden">
                          {staff.avatarUrl ? (
                            <img src={getMediaUrl(staff.avatarUrl)} alt={staff.fullName} className="w-full h-full object-cover" />
                          ) : (
                            staff.fullName.split(" ").pop()?.charAt(0)
                          )}
                        </div>
                        <p className="text-sm font-semibold text-gray-800">{staff.fullName}</p>
                      </div>
                    </td>

                    {/* Phone */}
                    <td className="px-5 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-1.5 text-sm text-gray-600 font-mono">
                        <Phone className="w-3.5 h-3.5 text-gray-400" />
                        {staff.phone}
                      </div>
                    </td>

                    {/* Gender */}
                    <td className="px-5 py-4 whitespace-nowrap text-sm text-gray-600">
                      {genderLabel(staff.gender)}
                    </td>

                    {/* Position */}
                    <td className="px-5 py-4 whitespace-nowrap">
                      {staff.position ? (
                        <span className="text-xs font-medium text-blue-700 bg-blue-50 px-2 py-1 rounded-md">
                          {staff.position}
                        </span>
                      ) : (
                        <span className="text-xs text-gray-400 italic">Chưa cập nhật</span>
                      )}
                    </td>

                    {/* Account status */}
                    <td className="px-5 py-4 whitespace-nowrap">
                      {staff.user ? (
                        <div>
                          <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600">
                            <UserCheck className="w-3.5 h-3.5" />
                            {roleNameMap[staff.user.role.name] ?? staff.user.role.name}
                          </div>
                          <p className="text-[11px] text-gray-400 mt-0.5 truncate max-w-[160px]">
                            {staff.user.email}
                          </p>
                          {!staff.user.isActive && (
                            <span className="text-[10px] text-red-500 font-medium">Bị khóa</span>
                          )}
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 text-xs text-amber-600">
                          <UserX className="w-3.5 h-3.5" />
                          Chưa có tài khoản
                        </div>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="px-5 py-4 whitespace-nowrap text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => setEditingStaff(staff)}
                          title="Chỉnh sửa"
                          className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <Popconfirm
                          title="Xóa hồ sơ nhân viên"
                          description="Bạn có chắc chắn muốn xóa nhân viên này?"
                          onConfirm={async () => {
                            const res = await deleteStaff(staff.id);
                            if (res.success) message.success("Đã xóa nhân viên");
                            else message.error(res.error || "Lỗi khi xóa");
                          }}
                          okText="Xóa"
                          cancelText="Hủy"
                          okButtonProps={{ danger: true }}
                        >
                          <button
                            title="Xóa"
                            className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </Popconfirm>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filtered.length === 0 && !loading && (
              <div className="p-12 text-center text-gray-400 text-sm">
                Không tìm thấy nhân viên nào phù hợp.
              </div>
            )}
          </div>
        )}
      </div>

      {/* Add Modal */}
      {isAdding && (
        <StaffFormModal
          onClose={() => setIsAdding(false)}
          onSubmit={createStaff}
        />
      )}

      {/* Edit Modal */}
      {editingStaff && (
        <StaffFormModal
          staff={editingStaff}
          onClose={() => setEditingStaff(null)}
          onSubmit={(data) => updateStaff(editingStaff.id, data)}
        />
      )}
    </div>
  );
}

// ─── Form Modal ──────────────────────────────────────────
function StaffFormModal({
  staff,
  onClose,
  onSubmit,
}: {
  staff?: Staff;
  onClose: () => void;
  onSubmit: (data: Partial<Staff> & { position?: string }) => Promise<{ success: boolean; error?: string }>;
}) {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const handleFinish = async (values: Partial<Staff> & { position?: string }) => {
    setLoading(true);
    const res = await onSubmit(values);
    setLoading(false);
    if (res.success) {
      message.success(staff ? "Cập nhật thành công" : "Thêm nhân viên thành công");
      onClose();
    } else {
      message.error(res.error || "Có lỗi xảy ra");
    }
  };

  return (
    <Modal
      title={
        <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
          <Edit2 className="w-5 h-5 text-blue-600" />
          <span className="text-base font-bold text-gray-800">
            {staff ? "Chỉnh sửa hồ sơ nhân viên" : "Thêm nhân viên mới"}
          </span>
        </div>
      }
      open
      onCancel={onClose}
      footer={null}
      width={520}
      centered
      destroyOnHidden
    >
      <Form
        form={form}
        layout="vertical"
        initialValues={staff ?? { gender: "male" }}
        onFinish={handleFinish}
        className="mt-5"
      >
        <div className="grid grid-cols-2 gap-x-4">
          <Form.Item
            label={<span className="text-xs font-bold text-gray-500 uppercase">Họ và tên</span>}
            name="fullName"
            rules={[{ required: true, message: "Vui lòng nhập họ tên" }]}
            className="col-span-2"
          >
            <Input className="rounded-lg py-2" placeholder="VD: Nguyễn Thị B" />
          </Form.Item>

          <Form.Item
            label={<span className="text-xs font-bold text-gray-500 uppercase">Số điện thoại</span>}
            name="phone"
            rules={[{ required: true, message: "Vui lòng nhập SĐT" }]}
          >
            <Input className="rounded-lg py-2" placeholder="0912345678" />
          </Form.Item>

          <Form.Item
            label={<span className="text-xs font-bold text-gray-500 uppercase">Giới tính</span>}
            name="gender"
          >
            <Select className="rounded-lg h-10">
              <Select.Option value="male">Nam</Select.Option>
              <Select.Option value="female">Nữ</Select.Option>
              <Select.Option value="other">Khác</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item
            label={<span className="text-xs font-bold text-gray-500 uppercase">Vị trí / Chức vụ</span>}
            name="position"
            className="col-span-2"
          >
            <Input className="rounded-lg py-2" placeholder="VD: Y tá phòng khám, Lễ tân..." />
          </Form.Item>
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 border border-gray-200 text-gray-600 text-sm font-medium rounded-xl hover:bg-gray-50 transition-colors"
          >
            Hủy
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition-colors disabled:opacity-50"
          >
            {loading ? "Đang lưu..." : staff ? "Lưu thay đổi" : "Thêm nhân viên"}
          </button>
        </div>
      </Form>
    </Modal>
  );
}
