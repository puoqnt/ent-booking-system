"use client";

import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  InputNumber,
  Select,
  Popconfirm,
  Tag,
  Switch,
} from "antd";
import { Activity, Plus, Search, Edit2, Trash2, Loader2 } from "lucide-react";
import { useMedicalServiceAdmin } from "@/hooks/useMedicalServiceAdmin";

export default function MedicalServicesAdminPage() {
  const {
    services,
    loading,
    isModalOpen,
    editingService,
    form,
    searchQ,
    setSearchQ,
    statusFilter,
    setStatusFilter,
    handleOpenModal,
    closeModal,
    handleFinish,
    handleDelete,
    handleToggleStatus,
    handleSearchSubmit,
  } = useMedicalServiceAdmin();

  const formatVND = (price: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(price);
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
            <Activity className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">
              Quản lý Dịch vụ khám
            </h1>
            <p className="text-sm text-gray-500">
              Quản lý danh sách dịch vụ kỹ thuật, nội soi, xét nghiệm và đơn giá áp dụng
            </p>
          </div>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-all hover:shadow-lg active:scale-95 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Thêm dịch vụ
        </button>
      </div>

      {/* Main card */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden relative">
        {loading && (
          <div className="absolute inset-0 bg-white/50 backdrop-blur-sm z-10 flex items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          </div>
        )}

        {/* Filters */}
        <div className="p-4 border-b border-gray-100 flex flex-wrap items-center gap-4">
          <div className="relative min-w-[300px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Tìm tên dịch vụ, mã dịch vụ..."
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearchSubmit()}
              className="w-80 pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all"
            />
          </div>

          <Select
            value={statusFilter}
            className="w-48 h-9"
            onChange={setStatusFilter}
            options={[
              { label: "Tất cả trạng thái", value: "all" },
              { label: "Đang hoạt động", value: "active" },
              { label: "Vô hiệu hóa", value: "inactive" },
            ]}
          />
        </div>

        {/* Table representation */}
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50/50 border-b border-gray-100">
                <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  Mã dịch vụ
                </th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  Tên dịch vụ
                </th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  Đơn giá
                </th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  Mô tả
                </th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  Trạng thái
                </th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider text-right">
                  Thao tác
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {services.length > 0 ? (
                services.map((service) => (
                  <tr
                    key={service.id}
                    className="hover:bg-blue-50/20 transition-colors"
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <code className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-md font-medium">
                        {service.serviceCode}
                      </code>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm font-semibold text-gray-800">
                        {service.name}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-700">
                      {formatVND(service.price)}
                    </td>
                    <td className="px-6 py-4 max-w-[400px]">
                      <p
                        className="text-sm text-gray-500 whitespace-normal break-words"
                        title={service.description || ""}
                      >
                        {service.description || "-"}
                      </p>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Tag
                        className={`rounded-full border-none px-3 py-0.5 text-xs font-medium cursor-pointer`}
                        color={service.isActive ? "green" : "red"}
                        onClick={() => handleToggleStatus(service)}
                        title="Click để thay đổi trạng thái nhanh"
                      >
                        {service.isActive ? "Hoạt động" : "Vô hiệu hóa"}
                      </Tag>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => handleOpenModal(service)}
                          className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all cursor-pointer"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <Popconfirm
                          title="Xác nhận xóa dịch vụ?"
                          description="Lưu ý: Nếu dịch vụ đã được sử dụng trong bệnh án của bệnh nhân, hệ thống sẽ tự động chuyển sang trạng thái Vô hiệu hóa thay vì xóa cứng."
                          onConfirm={() => handleDelete(service.id)}
                          okText="Xác nhận"
                          cancelText="Hủy"
                          okButtonProps={{ danger: true }}
                        >
                          <button className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all cursor-pointer">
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
                    className="px-6 py-12 text-center text-gray-400 text-sm"
                  >
                    Không tìm thấy dịch vụ nào phù hợp
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal CRUD Form */}
      <Modal
        title={editingService ? "Cập nhật dịch vụ khám" : "Thêm dịch vụ khám mới"}
        open={isModalOpen}
        onCancel={closeModal}
        footer={null}
        width={500}
        className="rounded-2xl overflow-hidden"
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleFinish}
          className="mt-4"
        >
          <Form.Item
            name="name"
            label="Tên dịch vụ khám"
            rules={[
              { required: true, message: "Vui lòng nhập tên dịch vụ khám" },
              { max: 255, message: "Tên dịch vụ tối đa 255 ký tự" },
            ]}
          >
            <Input
              placeholder="Ví dụ: Nội soi tai mũi họng bằng ống mềm"
              className="rounded-lg h-10"
            />
          </Form.Item>

          <Form.Item
            name="price"
            label="Đơn giá (VND)"
            rules={[
              { required: true, message: "Vui lòng nhập đơn giá dịch vụ" },
              {
                type: "number",
                min: 0,
                message: "Đơn giá không được âm",
              },
            ]}
          >
            <InputNumber<number>
              formatter={(value) =>
                `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")
              }
              parser={(value) =>
                value ? parseInt(value.replace(/\$\s?|(,*)/g, "")) : 0
              }
              className="w-full rounded-lg h-10 flex items-center"
              placeholder="Nhập giá tiền, ví dụ: 250,000"
              min={0}
            />
          </Form.Item>

          <Form.Item
            name="isActive"
            label="Trạng thái hoạt động"
            valuePropName="checked"
          >
            <Switch checkedChildren="Hoạt động" unCheckedChildren="Tắt" />
          </Form.Item>

          <Form.Item name="description" label="Mô tả chi tiết">
            <Input.TextArea
              placeholder="Nhập mô tả kỹ thuật hoặc quy trình thực hiện dịch vụ..."
              rows={4}
              className="rounded-lg"
            />
          </Form.Item>

          <div className="flex gap-3 justify-end mt-6">
            <Button onClick={closeModal} className="rounded-xl h-10 px-6">
              Hủy
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              className="bg-blue-600 hover:bg-blue-700 rounded-xl h-10 px-8 border-none shadow-md shadow-blue-500/20"
            >
              {editingService ? "Cập nhật" : "Lưu lại"}
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
}
