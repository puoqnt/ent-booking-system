"use client";
import { useState } from "react";
import { Stethoscope, Plus, Search, MoreHorizontal, CheckCircle, XCircle, Edit2 } from "lucide-react";

type DoctorTab = "all" | "accepting" | "inactive";

const mockDoctors = [
  {
    id: "1", fullName: "ThS.BS. Nguyễn Thu Hà", title: "ThS.BS", gender: "FEMALE",
    specialty: "Tai Mũi Họng", qualification: "Thạc sĩ Y khoa", licenseNumber: "TMH-001",
    isAcceptingPatients: true, isActive: true, practiceSince: "2015",
    avatarUrl: null, bio: "Chuyên gia về tai mũi họng với 9 năm kinh nghiệm.",
  },
  {
    id: "2", fullName: "BS. Lê Văn Đức", title: "BS", gender: "MALE",
    specialty: "Tai Mũi Họng", qualification: "Bác sĩ Y khoa", licenseNumber: "TMH-002",
    isAcceptingPatients: true, isActive: true, practiceSince: "2018",
    avatarUrl: null, bio: "Chuyên điều trị bệnh về tai và thính lực.",
  },
  {
    id: "3", fullName: "PGS.TS.BS. Phạm Minh Tuấn", title: "PGS.TS.BS", gender: "MALE",
    specialty: "Phẫu thuật TMH", qualification: "Phó Giáo sư Tiến Sĩ", licenseNumber: "TMH-003",
    isAcceptingPatients: false, isActive: true, practiceSince: "2010",
    avatarUrl: null, bio: "Chuyên gia phẫu thuật nội soi TMH.",
  },
];

export default function DoctorsAdminPage() {
  const [activeTab, setActiveTab] = useState<DoctorTab>("all");
  const [searchQ, setSearchQ] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);

  const filtered = mockDoctors.filter((d) => {
    const matchSearch = !searchQ || d.fullName.toLowerCase().includes(searchQ.toLowerCase()) || d.specialty.toLowerCase().includes(searchQ.toLowerCase());
    const matchTab =
      activeTab === "all" ||
      (activeTab === "accepting" && d.isAcceptingPatients) ||
      (activeTab === "inactive" && !d.isActive);
    return matchSearch && matchTab;
  });

  const editingDoctor = mockDoctors.find((d) => d.id === editingId);

  return (
    <div className="min-h-screen">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-teal-100 rounded-xl flex items-center justify-center">
            <Stethoscope className="w-5 h-5 text-teal-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Quản lý Bác sĩ</h1>
            <p className="text-sm text-gray-500">Hồ sơ, bằng cấp, chuyên môn & trạng thái nhận bệnh</p>
          </div>
        </div>
        <button onClick={() => setShowAddModal(true)} className="flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors shadow-sm">
          <Plus className="w-4 h-4" /> Thêm bác sĩ
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: "Tổng bác sĩ", value: mockDoctors.length, color: "text-teal-600" },
          { label: "Đang nhận bệnh", value: mockDoctors.filter((d) => d.isAcceptingPatients).length, color: "text-emerald-600" },
          { label: "Tạm dừng", value: mockDoctors.filter((d) => !d.isAcceptingPatients).length, color: "text-amber-500" },
        ].map((s, i) => (
          <div key={i} className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
        {/* Tabs + Search */}
        <div className="flex items-center justify-between px-5 pt-4 pb-0 border-b border-gray-100">
          <div className="flex gap-1">
            {([
              { key: "all", label: "Tất cả" },
              { key: "accepting", label: "Đang nhận bệnh" },
              { key: "inactive", label: "Tạm dừng" },
            ] as { key: DoctorTab; label: string }[]).map((t) => (
              <button key={t.key} onClick={() => setActiveTab(t.key)}
                className={`px-4 py-2.5 text-sm font-medium rounded-t-lg border-b-2 transition-colors ${activeTab === t.key ? "border-teal-600 text-teal-600 bg-teal-50/50" : "border-transparent text-gray-500 hover:text-gray-700"}`}>
                {t.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2 pb-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
              <input type="text" placeholder="Tìm tên, chuyên khoa..." value={searchQ} onChange={(e) => setSearchQ(e.target.value)}
                className="pl-8 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-400 w-52" />
            </div>
          </div>
        </div>

        {/* Doctor Cards Grid */}
        <div className="p-5 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((doctor) => (
            <div key={doctor.id} className="border border-gray-100 rounded-xl p-4 hover:border-teal-200 hover:shadow-md transition-all group">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-teal-400 to-cyan-500 rounded-full flex items-center justify-center text-white font-bold text-lg shrink-0">
                    {doctor.fullName.split(" ").pop()?.charAt(0)}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800 text-sm leading-tight">{doctor.fullName}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{doctor.specialty}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => setEditingId(doctor.id)} className="p-1.5 rounded-lg text-gray-400 hover:text-teal-600 hover:bg-teal-50 transition-colors">
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors">
                    <MoreHorizontal className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-gray-400">Chứng chỉ</span>
                  <span className="font-medium text-gray-600">{doctor.licenseNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Bằng cấp</span>
                  <span className="font-medium text-gray-600 truncate max-w-[140px] text-right">{doctor.qualification}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Hành nghề từ</span>
                  <span className="font-medium text-gray-600">{doctor.practiceSince}</span>
                </div>
              </div>

              <div className="mt-3 pt-3 border-t border-gray-50 flex items-center justify-between">
                <div className={`flex items-center gap-1.5 text-xs font-semibold ${doctor.isAcceptingPatients ? "text-emerald-600" : "text-amber-500"}`}>
                  {doctor.isAcceptingPatients ? <CheckCircle className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                  {doctor.isAcceptingPatients ? "Đang nhận bệnh" : "Tạm dừng"}
                </div>
                <button className={`text-xs px-2.5 py-1 rounded-lg font-medium transition-colors ${doctor.isAcceptingPatients ? "bg-amber-50 text-amber-600 hover:bg-amber-100" : "bg-emerald-50 text-emerald-600 hover:bg-emerald-100"}`}>
                  {doctor.isAcceptingPatients ? "Tạm dừng" : "Mở nhận bệnh"}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Edit Modal */}
      {editingDoctor && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center backdrop-blur-sm" onClick={() => setEditingId(null)}>
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-lg font-bold text-gray-900 mb-4">Chỉnh sửa: {editingDoctor.fullName}</h2>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: "Họ tên đầy đủ", val: editingDoctor.fullName },
                { label: "Danh xưng (title)", val: editingDoctor.title },
                { label: "Chứng chỉ hành nghề", val: editingDoctor.licenseNumber },
                { label: "Bằng cấp", val: editingDoctor.qualification },
                { label: "Chuyên khoa", val: editingDoctor.specialty },
                { label: "Năm bắt đầu hành nghề", val: editingDoctor.practiceSince },
              ].map(({ label, val }) => (
                <div key={label} className="col-span-2 sm:col-span-1">
                  <label className="block text-xs font-medium text-gray-600 mb-1">{label}</label>
                  <input defaultValue={val} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-400" />
                </div>
              ))}
              <div className="col-span-2">
                <label className="block text-xs font-medium text-gray-600 mb-1">Tiểu sử (bio)</label>
                <textarea defaultValue={editingDoctor.bio} rows={3} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-400 resize-none" />
              </div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setEditingId(null)} className="flex-1 py-2.5 border border-gray-200 text-gray-600 text-sm font-medium rounded-xl hover:bg-gray-50 transition-colors">Hủy</button>
              <button className="flex-1 py-2.5 bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold rounded-xl transition-colors">Lưu thay đổi</button>
            </div>
          </div>
        </div>
      )}

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center backdrop-blur-sm" onClick={() => setShowAddModal(false)}>
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md mx-4" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-lg font-bold text-gray-900 mb-4">Thêm bác sĩ mới</h2>
            <div className="space-y-3">
              {["Họ tên đầy đủ", "Danh xưng (ThS.BS, PGS.TS...)", "Chứng chỉ hành nghề", "Số điện thoại"].map((label) => (
                <div key={label}>
                  <label className="block text-xs font-medium text-gray-600 mb-1">{label}</label>
                  <input type="text" placeholder={`Nhập ${label.toLowerCase()}...`}
                    className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-400" />
                </div>
              ))}
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setShowAddModal(false)} className="flex-1 py-2.5 border border-gray-200 text-gray-600 text-sm font-medium rounded-xl hover:bg-gray-50 transition-colors">Hủy</button>
              <button className="flex-1 py-2.5 bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold rounded-xl transition-colors">Tạo hồ sơ</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
