"use client";
import { useState } from "react";
import {
  Stethoscope,
  Search,
  MoreHorizontal,
  XCircle,
  Edit2,
  Loader2,
  Eye,
  Info,
  CircleUserRound,
} from "lucide-react";
import {
  Tooltip,
  Modal,
  Form,
  Input,
  InputNumber,
  Select,
  Switch,
  DatePicker,
  message,
  Dropdown,
  Popconfirm,
  Upload,
} from "antd";
import { UploadCloud } from "lucide-react";
import { Doctor } from "@/types/doctor";
import dayjs from "dayjs";
import { useDoctors } from "@/hooks/useDoctors";

type DoctorTab = "all" | "accepting" | "inactive";

export default function DoctorsAdminPage() {
  const [activeTab, setActiveTab] = useState<DoctorTab>("all");
  const [searchQ, setSearchQ] = useState("");
  const [detailId, setDetailId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Fetch real data from hook
  const { doctors, loading, error, updateDoctor, deleteDoctor } = useDoctors();

  const filtered = doctors.filter((d) => {
    const matchSearch =
      !searchQ || d.fullName.toLowerCase().includes(searchQ.toLowerCase());
    const matchTab =
      activeTab === "all" ||
      (activeTab === "accepting" && d.isAcceptingPatients) ||
      (activeTab === "inactive" && !d.isActive);
    return matchSearch && matchTab;
  });

  const editingDoctor = doctors.find((d) => d.id === editingId);
  const detailedDoctor = doctors.find((d) => d.id === detailId);

  const formatPracticeSince = (date?: string | null) => {
    if (!date) return "N/A";
    return dayjs(date).year();
  };

  return (
    <div className="min-h-screen">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-teal-100 rounded-xl flex items-center justify-center">
            <Stethoscope className="w-5 h-5 text-teal-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Quản lý Bác sĩ</h1>
            <p className="text-sm text-gray-500">
              Hồ sơ, bằng cấp, chuyên môn & trạng thái nhận bệnh
            </p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          {
            label: "Tổng bác sĩ",
            value: doctors.length,
            color: "text-teal-600",
          },
          {
            label: "Đang nhận bệnh",
            value: doctors.filter((d) => d.isAcceptingPatients).length,
            color: "text-emerald-600",
          },
          {
            label: "Tạm dừng",
            value: doctors.filter((d) => !d.isActive).length,
            color: "text-amber-500",
          },
        ].map((s, i) => (
          <div
            key={i}
            className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm"
          >
            <p className={`text-2xl font-bold ${s.color}`}>
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin mt-1" />
              ) : (
                s.value
              )}
            </p>
            <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 relative">
        {loading && (
          <div className="absolute inset-0 bg-white/50 backdrop-blur-sm z-10 flex items-center justify-center rounded-2xl">
            <Loader2 className="w-8 h-8 animate-spin text-teal-600" />
          </div>
        )}

        {/* Tabs + Search */}
        <div className="flex items-center justify-between px-5 pt-4 pb-0 border-b border-gray-100">
          <div className="flex gap-1">
            {(
              [
                { key: "all", label: "Tất cả" },
                { key: "accepting", label: "Đang nhận bệnh" },
                { key: "inactive", label: "Tạm dừng" },
              ] as { key: DoctorTab; label: string }[]
            ).map((t) => (
              <button
                key={t.key}
                onClick={() => setActiveTab(t.key)}
                className={`px-4 py-2.5 text-sm font-medium rounded-t-lg border-b-2 transition-colors ${
                  activeTab === t.key
                    ? "border-teal-600 text-teal-600 bg-teal-50/50"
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
                placeholder="Tìm tên..."
                value={searchQ}
                onChange={(e) => setSearchQ(e.target.value)}
                className="pl-8 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-400 w-52"
              />
            </div>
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
                  <th className="px-5 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">
                    Bác sĩ
                  </th>
                  <th className="px-5 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">
                    CC Hành nghề
                  </th>
                  <th className="px-5 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">
                    Kinh nghiệm
                  </th>
                  <th className="px-5 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">
                    Trạng thái
                  </th>
                  <th className="px-5 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-right">
                    Thao tác
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map((doctor) => (
                  <tr
                    key={doctor.id}
                    className="hover:bg-teal-50/20 transition-colors"
                  >
                    <td className="px-5 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-linear-to-br from-teal-400 to-cyan-500 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0 overflow-hidden">
                          {doctor.avatarUrl ? (
                            <img
                              src={doctor.avatarUrl}
                              alt={doctor.fullName}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            doctor.fullName.split(" ").pop()?.charAt(0)
                          )}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-gray-800 leading-tight">
                            {doctor.title ? `${doctor.title}. ` : ""}
                            {doctor.fullName}
                          </p>
                          <p className="text-[11px] text-gray-500 mt-0.5">
                            {doctor.qualification?.[0] || "Tai Mũi Họng"}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      <span className="text-xs font-medium text-gray-600 bg-gray-100 px-2 py-1 rounded-md">
                        {doctor.licenseNumber || "N/A"}
                      </span>
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      <span className="text-sm text-gray-600">
                        {doctor.experienceYears || "0"} năm (từ{" "}
                        {formatPracticeSince(doctor.practiceStartDate)})
                      </span>
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      <div className="flex flex-col gap-1">
                        <div
                          className={`flex items-center gap-1.5 text-[11px] font-bold ${
                            doctor.isActive
                              ? "text-emerald-600"
                              : "text-red-500"
                          }`}
                        >
                          <div
                            className={`w-1.5 h-1.5 rounded-full ${
                              doctor.isActive ? "bg-emerald-600" : "bg-red-500"
                            }`}
                          />
                          {doctor.isActive ? "Đang làm việc" : "Tạm dừng"}
                        </div>
                        <div
                          className={`flex items-center gap-1.5 text-[10px] ${
                            doctor.isAcceptingPatients
                              ? "text-blue-600"
                              : "text-gray-400"
                          }`}
                        >
                          {doctor.isAcceptingPatients
                            ? "✓ Đang nhận bệnh"
                            : "○ Không nhận bệnh"}
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Tooltip title="Xem chi tiết" placement="top">
                          <button
                            onClick={() => setDetailId(doctor.id)}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                        </Tooltip>

                        <button
                          onClick={() => setEditingId(doctor.id)}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-teal-600 hover:bg-teal-50 transition-colors"
                          title="Chỉnh sửa hồ sơ"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <Dropdown
                          menu={{
                            items: [
                              {
                                key: "delete",
                                label: (
                                  <Popconfirm
                                    title="Xóa hồ sơ bác sĩ"
                                    description="Bạn có chắc chắn muốn xóa bác sĩ này? Hành động này không thể hoàn tác."
                                    onConfirm={async () => {
                                      const res = await deleteDoctor(doctor.id);
                                      if (res.success) {
                                        message.success("Đã xóa bác sĩ");
                                      } else {
                                        message.error(
                                          res.error || "Lỗi khi xóa",
                                        );
                                      }
                                    }}
                                    okText="Xóa"
                                    cancelText="Hủy"
                                    okButtonProps={{ danger: true }}
                                  >
                                    <div className="flex items-center gap-2 text-red-500">
                                      <XCircle className="w-4 h-4" />
                                      <span>Xóa bác sĩ</span>
                                    </div>
                                  </Popconfirm>
                                ),
                              },
                            ],
                          }}
                          trigger={["click"]}
                        >
                          <button
                            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
                            title="Thêm thao tác"
                          >
                            <MoreHorizontal className="w-4 h-4" />
                          </button>
                        </Dropdown>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && !loading && (
              <div className="p-12 text-center text-gray-400 text-sm">
                Không tìm thấy bác sĩ nào phù hợp.
              </div>
            )}
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {detailedDoctor && (
        <DoctorDetailModal
          doctor={detailedDoctor}
          onClose={() => setDetailId(null)}
        />
      )}

      {/* Edit Modal */}
      {editingDoctor && (
        <DoctorEditModal
          doctor={editingDoctor}
          onClose={() => setEditingId(null)}
          onUpdate={updateDoctor}
        />
      )}
    </div>
  );
}

function DoctorDetailModal({
  doctor,
  onClose,
}: {
  doctor: Doctor;
  onClose: () => void;
}) {
  return (
    <Modal
      open={!!doctor}
      onCancel={onClose}
      footer={null}
      width={600}
      centered
      className="doctor-detail-modal"
    >
      <div className="py-2">
        <div className="flex items-center gap-4 mb-6 border-b border-gray-50 pb-6">
          <div className="w-20 h-20 bg-gradient-to-br from-teal-400 to-cyan-500 rounded-2xl flex items-center justify-center text-white font-bold text-3xl shadow-lg ring-4 ring-teal-50 overflow-hidden">
            {doctor.avatarUrl ? (
              <img
                src={doctor.avatarUrl}
                alt={doctor.fullName}
                className="w-full h-full object-cover"
              />
            ) : (
              doctor.fullName.split(" ").pop()?.charAt(0)
            )}
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              {doctor.title ? `${doctor.title}. ` : ""}
              {doctor.fullName}
            </h2>
            <div className="flex items-center gap-2 mt-1">
              <span className="px-2.5 py-0.5 bg-teal-50 text-teal-600 text-xs font-bold rounded-full border border-teal-100 uppercase">
                {doctor.licenseNumber || "Chưa có CC"}
              </span>
              <span className="px-2.5 py-0.5 bg-gray-50 text-gray-500 text-xs font-medium rounded-full border border-gray-100">
                {doctor.experienceYears} năm kinh nghiệm
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-x-8 gap-y-6">
          <DetailItem
            label="Chuyên khoa"
            value={doctor.qualification?.[0] || "Tai Mũi Họng"}
          />
          <DetailItem
            label="Giới tính"
            value={
              doctor.gender === "male"
                ? "Nam"
                : doctor.gender === "female"
                  ? "Nữ"
                  : "Khác"
            }
          />
          <DetailItem label="Số điện thoại" value={doctor.phone} isMono />
          <DetailItem label="Email" value={doctor.email} />
          <DetailItem
            label="Hành nghề từ"
            value={
              doctor.practiceStartDate
                ? dayjs(doctor.practiceStartDate).format("MM/YYYY")
                : "Chưa cập nhật"
            }
          />
          <DetailItem
            label="Trạng thái"
            value={doctor.isActive ? "Đang làm việc" : "Nghỉ tạm thời"}
            isStatus
            status={doctor.isActive ? "success" : "error"}
          />

          <div className="col-span-2 space-y-2 bg-gray-50/50 p-4 rounded-xl border border-gray-100">
            <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
              <Info size={14} /> Tiểu sử & Giới thiệu
            </p>
            <p className="text-sm text-gray-600 leading-relaxed italic">
              {doctor.bio || "Bác sĩ chưa có thông tin giới thiệu chi tiết."}
            </p>
          </div>

          <div className="col-span-2 space-y-2">
            <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">
              Bằng cấp & Chứng chỉ
            </p>
            <div className="flex flex-wrap gap-2">
              {doctor.qualification?.map((q, i) => (
                <span
                  key={i}
                  className="px-3 py-1 bg-white border border-gray-200 text-gray-700 text-xs rounded-lg font-medium shadow-xs"
                >
                  {q}
                </span>
              ))}
              {(!doctor.qualification || doctor.qualification.length === 0) && (
                <span className="text-xs text-gray-400 italic">
                  Chưa cập nhật bằng cấp.
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="mt-8 pt-4 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2.5 bg-gray-900 text-white rounded-xl text-sm font-semibold hover:bg-black transition-colors shadow-lg"
          >
            Đóng
          </button>
        </div>
      </div>
    </Modal>
  );
}

function DetailItem({
  label,
  value,
  isMono,
  isStatus,
  status,
}: {
  label: string;
  value?: string | null;
  isMono?: boolean;
  isStatus?: boolean;
  status?: "success" | "error";
}) {
  return (
    <div className="space-y-1">
      <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">
        {label}
      </p>
      {isStatus ? (
        <div
          className={`flex items-center gap-1.5 text-sm font-bold ${status === "success" ? "text-emerald-600" : "text-red-500"}`}
        >
          <div
            className={`w-1.5 h-1.5 rounded-full ${status === "success" ? "bg-emerald-600" : "bg-red-500"}`}
          />
          {value || "-"}
        </div>
      ) : (
        <p
          className={`text-sm font-semibold text-gray-800 ${isMono ? "font-mono" : ""}`}
        >
          {value || "-"}
        </p>
      )}
    </div>
  );
}
function DoctorEditModal({
  doctor,
  onClose,
  onUpdate,
}: {
  doctor: Doctor;
  onClose: () => void;
  onUpdate: (
    id: string,
    data: Partial<Doctor>,
  ) => Promise<{ success: boolean; error?: string }>;
}) {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [avatarBase64, setAvatarBase64] = useState<string | null>(
    doctor.avatarUrl || null,
  );

  interface DoctorFormValues extends Omit<
    Partial<Doctor>,
    "practiceStartDate"
  > {
    practiceStartDate?: dayjs.Dayjs | null;
  }

  const handleFinish = async (values: DoctorFormValues) => {
    setLoading(true);
    const formattedValues = {
      ...values,
      avatarUrl: avatarBase64,
      practiceStartDate: values.practiceStartDate
        ? values.practiceStartDate.toISOString()
        : null,
    };
    const res = await onUpdate(doctor.id, formattedValues);
    setLoading(false);
    if (res.success) {
      message.success("Cập nhật thông tin bác sĩ thành công");
      onClose();
    } else {
      message.error(res.error || "Có lỗi xảy ra khi cập nhật");
    }
  };

  return (
    <Modal
      title={
        <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
          <Edit2 className="w-5 h-5 text-teal-600" />
          <span className="text-lg font-bold text-gray-800">
            Chỉnh sửa hồ sơ Bác sĩ
          </span>
        </div>
      }
      open={!!doctor}
      onCancel={onClose}
      footer={null}
      width={700}
      centered
      destroyOnHidden
    >
      <Form
        form={form}
        layout="vertical"
        initialValues={{
          ...doctor,
          practiceStartDate: doctor.practiceStartDate
            ? dayjs(doctor.practiceStartDate)
            : null,
        }}
        onFinish={handleFinish}
        className="mt-6"
      >
        <div className="grid grid-cols-2 gap-x-6">
          <Form.Item
            label={
              <span className="text-xs font-bold text-gray-500 uppercase">
                Họ và tên
              </span>
            }
            name="fullName"
            rules={[{ required: true, message: "Vui lòng nhập họ tên" }]}
          >
            <Input className="rounded-lg py-2" placeholder="VD: Nguyễn Văn A" />
          </Form.Item>

          <Form.Item
            label={
              <span className="text-xs font-bold text-gray-500 uppercase">
                Học hàm/Học vị
              </span>
            }
            name="title"
          >
            <Select className="rounded-lg h-10" placeholder="Chọn học hàm/vị">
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
          </Form.Item>

          <Form.Item
            label={
              <span className="text-xs font-bold text-gray-500 uppercase">
                Số giấy phép hành nghề
              </span>
            }
            name="licenseNumber"
            rules={[{ required: true, message: "Vui lòng nhập số giấy phép" }]}
          >
            <Input
              className="rounded-lg py-2"
              placeholder="VD: 012345/BYT-CCHN"
            />
          </Form.Item>

          <Form.Item
            label={
              <span className="text-xs font-bold text-gray-500 uppercase">
                Năm kinh nghiệm
              </span>
            }
            name="experienceYears"
          >
            <InputNumber
              className="w-full rounded-lg py-1"
              min={0}
              placeholder="VD: 10"
            />
          </Form.Item>

          <Form.Item
            label={
              <span className="text-xs font-bold text-gray-500 uppercase">
                Ngày bắt đầu hành nghề
              </span>
            }
            name="practiceStartDate"
          >
            <DatePicker
              className="w-full rounded-lg py-2"
              format="DD/MM/YYYY"
              placeholder="Chọn ngày"
            />
          </Form.Item>

          <Form.Item
            label={
              <span className="text-xs font-bold text-gray-500 uppercase">
                Giới tính
              </span>
            }
            name="gender"
          >
            <Select className="rounded-lg h-10">
              <Select.Option value="male">Nam</Select.Option>
              <Select.Option value="female">Nữ</Select.Option>
              <Select.Option value="other">Khác</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item
            label={
              <span className="text-xs font-bold text-gray-500 uppercase">
                Trạng thái nhận bệnh
              </span>
            }
            name="isAcceptingPatients"
            valuePropName="checked"
          >
            <Switch checkedChildren="Đang nhận" unCheckedChildren="Tạm dừng" />
          </Form.Item>

          <Form.Item
            label={
              <span className="text-xs font-bold text-gray-500 uppercase">
                Trạng thái hoạt động
              </span>
            }
            name="isActive"
            valuePropName="checked"
          >
            <Switch checkedChildren="Hoạt động" unCheckedChildren="Nghỉ việc" />
          </Form.Item>

          <Form.Item
            className="col-span-2"
            label={
              <span className="text-xs font-bold text-gray-500 uppercase">
                Bằng cấp & Chứng chỉ
              </span>
            }
            name="qualification"
          >
            <Select
              mode="tags"
              className="rounded-lg h-auto"
              placeholder="Nhập bằng cấp và nhấn Enter..."
            />
          </Form.Item>

          <Form.Item
            className="col-span-2"
            label={
              <span className="text-xs font-bold text-gray-500 uppercase">
                Tiểu sử & Giới thiệu
              </span>
            }
            name="bio"
          >
            <Input.TextArea
              rows={4}
              className="rounded-lg"
              placeholder="Nhập tiểu sử tóm tắt..."
            />
          </Form.Item>

          <Form.Item
            className="col-span-2"
            label={
              <span className="text-xs font-bold text-gray-500 uppercase">
                Ảnh đại diện
              </span>
            }
          >
            <div className="flex items-center gap-6 p-4 bg-gray-50 rounded-xl border border-dashed border-gray-200">
              <div className="relative group">
                <div className="w-20 h-20 bg-white rounded-full border border-gray-100 flex items-center justify-center overflow-hidden shadow-sm group-hover:border-teal-300 transition-colors">
                  {avatarBase64 ? (
                    <img
                      src={avatarBase64}
                      alt="Avatar"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <CircleUserRound className="w-10 h-10 text-gray-200" />
                  )}
                </div>
              </div>

              <div className="flex-1">
                <Upload
                  accept="image/*"
                  showUploadList={false}
                  beforeUpload={(file) => {
                    const reader = new FileReader();
                    reader.onload = (e) => {
                      setAvatarBase64(e.target?.result as string);
                    };
                    reader.readAsDataURL(file);
                    return false; // Prevent auto upload
                  }}
                >
                  <button
                    type="button"
                    className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-semibold text-gray-700 hover:border-teal-500 hover:text-teal-600 transition-all shadow-xs"
                  >
                    <UploadCloud className="w-4 h-4" />
                    Tải ảnh lên
                  </button>
                </Upload>
                <p className="text-[11px] text-gray-400 mt-2 italic">
                  Chấp nhận JPG, PNG. Dung lượng tối đa 2MB.
                </p>
              </div>

              {avatarBase64 && (
                <button
                  type="button"
                  onClick={() => setAvatarBase64(null)}
                  className="text-xs text-red-500 font-bold hover:underline"
                >
                  Gỡ ảnh
                </button>
              )}
            </div>
          </Form.Item>
        </div>

        <div className="flex justify-end gap-3 mt-4 pt-6 border-t border-gray-50">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold text-gray-500 hover:bg-gray-100 transition-colors"
          >
            Hủy bỏ
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold px-8 py-2.5 rounded-xl transition-colors shadow-lg disabled:opacity-50"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            Lưu thay đổi
          </button>
        </div>
      </Form>
    </Modal>
  );
}
