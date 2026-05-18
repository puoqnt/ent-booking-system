"use client";
import { useState } from "react";
import { Users, Search, Plus, Loader2, Edit2, Trash2, X } from "lucide-react";
import { usePatients } from "@/hooks/usePatients";
import { patientApi, CreatePatientPayload } from "@/services/patient.service";
import { Patient } from "@/types/patient";
import { message, Popconfirm } from "antd";

const GENDER_OPTS = [
  { label: "Nam", value: "male" },
  { label: "Nữ", value: "female" },
  { label: "Khác", value: "other" },
];

const EMPTY_FORM: CreatePatientPayload = {
  fullName: "",
  phone: "",
  dateOfBirth: "",
  gender: "other",
  email: "",
  address: "",
};

export default function PatientsAdminPage() {
  const [searchQ, setSearchQ] = useState("");
  const [modalMode, setModalMode] = useState<"create" | "edit" | null>(null);
  const [editing, setEditing] = useState<Patient | null>(null);
  const [form, setForm] = useState<CreatePatientPayload>(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);

  const { patients, loading, error, fetchPatients } = usePatients();

  const filtered = patients.filter(
    (p: Patient) =>
      !searchQ ||
      p.fullName.toLowerCase().includes(searchQ.toLowerCase()) ||
      p.phone.includes(searchQ) ||
      p.patientCode.toLowerCase().includes(searchQ.toLowerCase()),
  );

  const formatDate = (dateString: string | Date) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString("vi-VN");
  };

  const formatGender = (gender?: string | null) => {
    if (!gender) return "Khác";
    const g = gender.toLowerCase();
    if (g === "male") return "Nam";
    if (g === "female") return "Nữ";
    return "Khác";
  };

  const toInputDate = (d: string | Date) => {
    if (!d) return "";
    const date = new Date(d);
    return date.toISOString().split("T")[0];
  };

  function openCreate() {
    setForm(EMPTY_FORM);
    setEditing(null);
    setModalMode("create");
  }

  function openEdit(p: Patient) {
    setEditing(p);
    setForm({
      fullName: p.fullName,
      phone: p.phone,
      dateOfBirth: toInputDate(p.dateOfBirth),
      gender: p.gender,
      email: p.email || "",
      address: p.address || "",
    });
    setModalMode("edit");
  }

  function closeModal() {
    setModalMode(null);
    setEditing(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.fullName || !form.phone || !form.dateOfBirth) {
      message.error("Vui lòng điền đầy đủ thông tin bắt buộc");
      return;
    }
    setSubmitting(true);
    try {
      if (modalMode === "create") {
        await patientApi.create(form);
        message.success("Thêm bệnh nhân thành công");
      } else if (modalMode === "edit" && editing) {
        await patientApi.update(editing.id, form);
        message.success("Cập nhật hồ sơ thành công");
      }
      closeModal();
      fetchPatients();
    } catch {
      message.error("Có lỗi xảy ra, vui lòng thử lại");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: string) {
    try {
      await patientApi.delete(id);
      message.success("Đã xóa bệnh nhân");
      fetchPatients();
    } catch {
      message.error("Không thể xóa bệnh nhân này");
    }
  }

  return (
    <div className="min-h-screen">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
            <Users className="w-5 h-5 text-emerald-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">
              Quản lý Bệnh nhân
            </h1>
            <p className="text-sm text-gray-500">
              Danh sách hồ sơ bệnh nhân toàn hệ thống
            </p>
          </div>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors"
        >
          <Plus className="w-4 h-4" /> Thêm bệnh nhân
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden">
        {loading && (
          <div className="absolute inset-0 bg-white/50 backdrop-blur-sm z-10 flex items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
          </div>
        )}

        <div className="p-4 border-b border-gray-100">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Tìm tên, SĐT, mã bệnh nhân..."
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        {error ? (
          <div className="p-10 text-center text-red-500">{error}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  {[
                    "Bệnh nhân",
                    "Ngày sinh",
                    "Liên hệ",
                    "Mã BN",
                    "Địa chỉ",
                    "Thao tác",
                  ].map((h) => (
                    <th
                      key={h}
                      className="text-left px-5 py-3 font-semibold text-gray-600 uppercase text-xs tracking-wider"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.length > 0 ? (
                  filtered.map((p: Patient) => (
                    <tr
                      key={p.id}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      <td className="px-5 py-4">
                        <div className="font-medium text-gray-900">
                          {p.fullName}
                        </div>
                        <div className="text-xs text-gray-500 uppercase">
                          {formatGender(p.gender)}
                        </div>
                      </td>
                      <td className="px-5 py-4 text-gray-500">
                        {formatDate(p.dateOfBirth)}
                      </td>
                      <td className="px-5 py-4">
                        <div className="text-gray-900">{p.phone}</div>
                        <div className="text-sm text-gray-500">
                          {p.email || "-"}
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span className="px-2 py-1 bg-blue-50 text-blue-600 rounded font-bold text-xs">
                          {p.patientCode}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-gray-500 truncate max-w-[150px] whitespace-break-spaces wrap-break-word">
                        {p.address || "-"}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => openEdit(p)}
                            className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                            title="Chỉnh sửa"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <Popconfirm
                            title="Xóa bệnh nhân?"
                            description="Bạn có chắc chắn muốn xóa hồ sơ này?"
                            onConfirm={() => handleDelete(p.id)}
                            okText="Xóa"
                            cancelText="Hủy"
                            okButtonProps={{ danger: true }}
                          >
                            <button
                              className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                              title="Xóa"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </Popconfirm>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-5 py-10 text-center text-gray-400 italic"
                    >
                      Không tìm thấy bệnh nhân nào
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Thêm / Sửa */}
      {modalMode && (
        <div className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden">
            <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-gray-50">
              <h3 className="font-bold text-gray-900">
                {modalMode === "create"
                  ? "Thêm bệnh nhân mới"
                  : "Chỉnh sửa hồ sơ bệnh nhân"}
              </h3>
              <button
                onClick={closeModal}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Họ và tên <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={form.fullName}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, fullName: e.target.value }))
                    }
                    placeholder="Nguyễn Văn A"
                    className="mt-1 w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-emerald-500"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Số điện thoại <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, phone: e.target.value }))
                    }
                    placeholder="0901234567"
                    className="mt-1 w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-emerald-500"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Ngày sinh <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={form.dateOfBirth}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, dateOfBirth: e.target.value }))
                    }
                    className="mt-1 w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-emerald-500"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Giới tính
                  </label>
                  <select
                    value={form.gender || ""}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        gender: e.target.value as "male" | "female" | "other",
                      }))
                    }
                    className="mt-1 w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-emerald-500"
                  >
                    <option value="">Chọn giới tính</option>
                    {GENDER_OPTS.map((g) => (
                      <option key={g.value} value={g.value}>
                        {g.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Email
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, email: e.target.value }))
                    }
                    placeholder="email@example.com"
                    className="mt-1 w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div className="col-span-2">
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Địa chỉ
                  </label>
                  <input
                    type="text"
                    value={form.address}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, address: e.target.value }))
                    }
                    placeholder="123 Đường ABC, Quận 1, TP.HCM"
                    className="mt-1 w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-5 py-2 text-sm font-semibold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-colors flex items-center gap-2 disabled:opacity-50"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  {modalMode === "create" ? "Thêm bệnh nhân" : "Lưu thay đổi"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
