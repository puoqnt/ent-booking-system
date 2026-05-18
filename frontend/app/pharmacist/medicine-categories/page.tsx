"use client";
import { Table, Button, Modal, Form, Input, Popconfirm } from "antd";
import {
  LayoutGrid,
  Plus,
  Search,
  Edit2,
  Trash2,
  Loader2,
  Calendar,
} from "lucide-react";
import { useCategoryAdmin } from "@/hooks/useCategoryAdmin";
import dayjs from "dayjs";

export default function PharmacistMedicineCategoriesPage() {
  const {
    categories,
    loading,
    searchQ,
    setSearchQ,
  } = useCategoryAdmin();

  const formatDate = (date: string) => {
    return dayjs(date).format("DD/MM/YYYY HH:mm");
  };

  return (
    <div className="min-h-screen">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
            <LayoutGrid className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">
              Quản lý Danh mục thuốc
            </h1>
            <p className="text-sm text-gray-500">
              Phân loại thuốc để dễ dàng quản lý và tìm kiếm
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden relative">
        {loading && (
          <div className="absolute inset-0 bg-white/50 backdrop-blur-sm z-10 flex items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          </div>
        )}

        <div className="p-4 border-b border-gray-100 flex items-center gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Tìm tên hoặc mã danh mục..."
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50/50 border-b border-gray-100">
                <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider text-center">
                  Mã
                </th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  Tên danh mục
                </th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  Mô tả
                </th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  Ngày thêm
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {categories.length > 0 ? (
                categories.map((cat) => (
                  <tr
                    key={cat.id}
                    className="hover:bg-blue-50/20 transition-colors"
                  >
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <code className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-md font-medium">
                        {cat.categoryCode}
                      </code>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-semibold text-gray-800">
                          {cat.name}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm text-gray-500 max-w-xs truncate">
                        {cat.description || "-"}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-1.5 text-xs text-gray-500">
                          <Plus className="w-3 h-3" />
                          <span>{formatDate(cat.createdAt)}</span>
                        </div>
                        {cat.updatedAt !== cat.createdAt && (
                          <div className="flex items-center gap-1.5 text-[10px] text-gray-400">
                            <Edit2 className="w-2.5 h-2.5" />
                            <span>Sửa: {formatDate(cat.updatedAt)}</span>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={4}
                    className="px-6 py-12 text-center text-gray-400 text-sm"
                  >
                    Không tìm thấy danh mục nào
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
