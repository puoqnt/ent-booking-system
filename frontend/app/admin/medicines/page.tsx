"use client";
import {
  Button,
  Modal,
  Form,
  Input,
  InputNumber,
  Select,
  Popconfirm,
  Tag,
} from "antd";
import { Package, Plus, Search, Edit2, Trash2, Loader2 } from "lucide-react";
import { useMedicineAdmin } from "@/hooks/useMedicineAdmin";

export default function MedicinesAdminPage() {
  const {
    medicines,
    categories,
    loading,
    isModalOpen,
    editingMedicine,
    form,
    searchQ,
    setSearchQ,
    setSelectedCategory,
    handleOpenModal,
    closeModal,
    handleFinish,
    handleDelete,
    handleSearchSubmit,
  } = useMedicineAdmin();

  return (
    <div className="min-h-screen">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center">
            <Package className="w-5 h-5 text-indigo-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">
              Quản lý Kho thuốc
            </h1>
            <p className="text-sm text-gray-500">
              Xem, chỉnh sửa và quản lý lượng tồn kho thuốc
            </p>
          </div>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-all hover:shadow-lg active:scale-95"
        >
          <Plus className="w-4 h-4" /> Thêm thuốc
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden relative">
        {loading && (
          <div className="absolute inset-0 bg-white/50 backdrop-blur-sm z-10 flex items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
          </div>
        )}

        <div className="p-4 border-b border-gray-100 flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-4">
            <div className="relative min-w-[300px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Tìm tên thuốc, mã thuốc..."
                value={searchQ}
                onChange={(e) => setSearchQ(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearchSubmit()}
                className="w-80 pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 transition-all"
              />
            </div>

            {/* <Button
              onClick={handleSearchSubmit}
              className="h-9! border-gray-200! "
            >
              Tìm kiếm
            </Button> */}
          </div>
          <Select
            placeholder="Lọc theo danh mục"
            className="w-48 h-10"
            allowClear
            onChange={setSelectedCategory}
            options={categories.map((c) => ({ label: c.name, value: c.id }))}
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50/50 border-b border-gray-100">
                <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  Mã thuốc
                </th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  Tên thuốc
                </th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  Mô tả
                </th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  Danh mục
                </th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  Đơn vị
                </th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  Đường dùng
                </th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  Tồn kho
                </th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  Giá tiền/đơn vị
                </th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider text-right">
                  Thao tác
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {medicines.length > 0 ? (
                medicines.map((med) => (
                  <tr
                    key={med.id}
                    className="hover:bg-indigo-50/20 transition-colors"
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <code className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-md font-medium">
                        {med.medicineCode}
                      </code>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm font-semibold text-gray-800">
                        {med.name}
                      </span>
                    </td>
                    <td className="px-6 py-4 max-w-[400px]">
                      <p
                        className="text-sm text-gray-500 whitespace-normal wrap-break-word"
                        title={med.description || ""}
                      >
                        {med.description || "-"}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      {med.category ? (
                        <Tag className="rounded-full border-none bg-indigo-50 text-indigo-600 px-3 py-0.5 text-xs font-medium">
                          {med.category.name}
                        </Tag>
                      ) : (
                        <Tag className="rounded-full border-none bg-gray-100 text-gray-500 px-3 py-0.5 text-xs font-medium">
                          Chưa phân loại
                        </Tag>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {med.unit}
                    </td>
                    <td className="px-6 py-4">
                      <Tag className="rounded-md border-none bg-emerald-50 text-emerald-600 px-2 py-0.5 text-xs font-medium uppercase">
                        {med.usageRoute || "N/A"}
                      </Tag>
                    </td>
                      <td className="px-6 py-4">
                        {(() => {
                          const isLiquid = med.unit && ["chai", "lọ"].includes(med.unit.toLowerCase().trim());
                          const threshold = isLiquid ? 10 : 50;
                          const isLowStock = med.quantity <= threshold;
                          
                          return (
                            <div className="flex items-center gap-2">
                              <span
                                className={`text-sm font-bold ${isLowStock ? "text-red-500" : "text-gray-700"}`}
                              >
                                {med.quantity}
                              </span>
                              {isLowStock && (
                                <span className="text-[10px] bg-red-50 text-red-600 px-1.5 py-0.5 rounded-md font-medium uppercase tracking-wider">
                                  Sắp hết
                                </span>
                              )}
                            </div>
                          );
                        })()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-700">
                        {med.price ? `${med.price.toLocaleString()} VNĐ` : "0 VNĐ"}
                      </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => handleOpenModal(med)}
                          className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <Popconfirm
                          title="Xóa thuốc khỏi kho?"
                          description="Xác nhận xóa thuốc ra khỏi danh sách quản lý."
                          onConfirm={() => handleDelete(med.id)}
                          okText="Xóa"
                          cancelText="Hủy"
                          okButtonProps={{ danger: true }}
                        >
                          <button className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all">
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
                    colSpan={9}
                    className="px-6 py-12 text-center text-gray-400 text-sm"
                  >
                    Không tìm thấy thuốc nào trong kho
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        title={editingMedicine ? "Cập nhật thuốc" : "Thêm thuốc vào kho"}
        open={isModalOpen}
        onCancel={closeModal}
        footer={null}
        width={600}
        className="rounded-2xl overflow-hidden"
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleFinish}
          className="mt-4 grid grid-cols-2 gap-x-4"
        >
          <Form.Item
            name="name"
            label="Tên thuốc"
            className="col-span-2"
            rules={[{ required: true, message: "Nhập tên thuốc" }]}
          >
            <Input
              placeholder="Ví dụ: Paracetamol 500mg"
              className="rounded-lg h-10"
            />
          </Form.Item>

          <Form.Item
            name="categoryId"
            label="Danh mục"
            rules={[{ required: true, message: "Chọn danh mục" }]}
          >
            <Select
              placeholder="Chọn danh mục"
              className="h-10"
              options={categories.map((c) => ({ label: c.name, value: c.id }))}
            />
          </Form.Item>

          <Form.Item
            name="unit"
            label="Đơn vị tính"
            rules={[{ required: true, message: "Nhập đơn vị" }]}
          >
            <Input
              placeholder="Ví dụ: Viên, Gói, Ống..."
              className="rounded-lg h-10"
            />
          </Form.Item>

          <Form.Item
            name="quantity"
            label="Số lượng trong kho"
            rules={[{ required: true, message: "Nhập số lượng" }]}
          >
            <InputNumber
              className="w-full rounded-lg h-10 flex items-center"
              min={0}
            />
          </Form.Item>

          <Form.Item
            name="price"
            label="Giá bán / đơn vị (VNĐ)"
            rules={[{ required: true, message: "Nhập giá tiền" }]}
          >
            <InputNumber
              className="w-full rounded-lg h-10 flex items-center"
              min={0}
              formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
              parser={(value) => value?.replace(/\$\s?|(,*)/g, "") as any}
            />
          </Form.Item>

          <Form.Item
            name="usageRoute"
            label="Đường dùng (ví dụ: uống, tiêm...)"
            className="col-span-2"
          >
            <Input
              placeholder="Ví dụ: uống, tiêm, nhỏ mắt, bôi..."
              className="rounded-lg h-10"
            />
          </Form.Item>

          <Form.Item name="description" label="Mô tả" className="col-span-2">
            <Input.TextArea
              placeholder="Thông tin chi tiết về thuốc..."
              rows={3}
              className="rounded-lg"
            />
          </Form.Item>

          <div className="flex gap-3 justify-end mt-6 col-span-2">
            <Button onClick={closeModal} className="rounded-xl h-10 px-6">
              Hủy
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              className="bg-indigo-600 hover:bg-indigo-700 rounded-xl h-10 px-8 border-none shadow-md shadow-indigo-500/20"
            >
              {editingMedicine ? "Cập nhật" : "Lưu vào kho"}
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
}
