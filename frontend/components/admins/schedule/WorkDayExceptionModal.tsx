"use client";

import React, { useState, useEffect } from "react";
import { Modal, Button, DatePicker, Select, Input, Table, Tag, Popconfirm, message } from "antd";
import { CalendarX, Plus, Trash2, Info } from "lucide-react";
import { scheduleApi } from "@/services/schedule.service";
import { WorkDayException } from "@/types/schedule";
import dayjs from "dayjs";

interface WorkDayExceptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  doctorId: string;
  doctorName?: string;
}

export const WorkDayExceptionModal = ({
  isOpen,
  onClose,
  doctorId,
  doctorName,
}: WorkDayExceptionModalProps) => {
  const [loading, setLoading] = useState(false);
  const [exceptions, setExceptions] = useState<WorkDayException[]>([]);
  const [submitting, setSubmitting] = useState(false);

  // Form state
  const [newDate, setNewDate] = useState<dayjs.Dayjs | null>(null);
  const [isAvailable, setIsAvailable] = useState<boolean>(false); // Mặc định là Nghỉ
  const [reason, setReason] = useState("");

  useEffect(() => {
    if (isOpen && doctorId) {
      loadExceptions();
    }
  }, [isOpen, doctorId]);

  const loadExceptions = async () => {
    setLoading(true);
    try {
      const data = await scheduleApi.getExceptions(doctorId);
      setExceptions(data);
    } catch (error) {
      message.error("Không thể tải danh sách ngoại lệ");
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async () => {
    if (!newDate) {
      message.warning("Vui lòng chọn ngày");
      return;
    }
    setSubmitting(true);
    try {
      await scheduleApi.createException({
        doctorId,
        exceptionDate: newDate.format("YYYY-MM-DD"),
        isAvailable,
        reason: reason || undefined,
      });
      message.success("Thêm ngoại lệ thành công");
      setNewDate(null);
      setReason("");
      loadExceptions();
    } catch (error) {
      message.error("Không thể thêm ngoại lệ");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await scheduleApi.deleteException(id);
      message.success("Đã xóa ngoại lệ");
      loadExceptions();
    } catch (error) {
      message.error("Xóa thất bại");
    }
  };

  const columns = [
    {
      title: "Ngày",
      dataIndex: "exceptionDate",
      key: "exceptionDate",
      render: (date: string) => dayjs(date).format("DD/MM/YYYY"),
    },
    {
      title: "Loại",
      dataIndex: "isAvailable",
      key: "isAvailable",
      render: (available: boolean) => (
        <Tag color={available ? "green" : "red"} className="rounded-lg px-3">
          {available ? "Làm thêm" : "Nghỉ"}
        </Tag>
      ),
    },
    {
      title: "Lý do",
      dataIndex: "reason",
      key: "reason",
      render: (text: string) => text || "-",
    },
    {
      title: "Thao tác",
      key: "action",
      width: 100,
      render: (_: any, record: WorkDayException) => (
        <Popconfirm
          title="Xóa ngoại lệ này?"
          onConfirm={() => handleDelete(record.id)}
          okText="Xóa"
          cancelText="Hủy"
        >
          <Button 
            type="text" 
            danger 
            icon={<Trash2 className="w-4 h-4" />} 
            className="hover:bg-red-50 rounded-lg flex items-center justify-center"
          />
        </Popconfirm>
      ),
    },
  ];

  return (
    <Modal
      title={
        <div className="flex items-center gap-3 py-1">
          <div className="p-2 bg-red-50 rounded-xl">
            <CalendarX className="w-5 h-5 text-red-600" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-800">Quản lý ngày nghỉ/ngoại lệ</h3>
            <p className="text-xs font-normal text-slate-500">Bác sĩ: {doctorName || "Đang tải..."}</p>
          </div>
        </div>
      }
      open={isOpen}
      onCancel={onClose}
      footer={null}
      width={700}
      className="premium-modal"
      centered
    >
      <div className="py-2 space-y-6">
        {/* Add Form */}
        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-4">
          <h4 className="text-sm font-bold text-slate-700 flex items-center gap-2">
            <Plus className="w-4 h-4" /> Thêm ngoại lệ mới
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-500">Chọn ngày</label>
              <DatePicker 
                className="w-full h-10 rounded-xl" 
                value={newDate}
                onChange={setNewDate}
                format="DD/MM/YYYY"
                disabledDate={(current) => current && current < dayjs().startOf('day')}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-500">Loại</label>
              <Select 
                className="w-full h-10 rounded-xl"
                value={isAvailable}
                onChange={setIsAvailable}
                options={[
                  { label: "Báo nghỉ", value: false },
                  { label: "Làm thêm (OT)", value: true },
                ]}
              />
            </div>
            <div className="flex items-end">
              <Button 
                type="primary" 
                onClick={handleAdd}
                loading={submitting}
                className="w-full h-10 rounded-xl bg-indigo-600 hover:bg-indigo-700 font-bold shadow-lg shadow-indigo-100"
              >
                Thêm ngay
              </Button>
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-500">Lý do (không bắt buộc)</label>
            <Input 
              placeholder="Vd: Nghỉ lễ, Đi hội thảo..." 
              className="h-10 rounded-xl"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </div>
        </div>

        {/* List Table */}
        <div className="space-y-3">
          <h4 className="text-sm font-bold text-slate-700">Danh sách ngoại lệ đã thiết lập</h4>
          <Table 
            dataSource={exceptions} 
            columns={columns} 
            loading={loading}
            rowKey="id"
            pagination={{ pageSize: 5 }}
            className="premium-table border border-slate-100 rounded-xl overflow-hidden"
          />
        </div>

        <div className="bg-blue-50 border border-blue-100 p-4 rounded-2xl flex gap-3">
          <Info className="w-5 h-5 text-blue-600 shrink-0" />
          <div className="text-xs text-blue-800 leading-relaxed">
            <p><span className="font-bold">Cơ chế hoạt động:</span></p>
            <ul className="list-disc ml-4 space-y-1">
              <li>Khi bác sĩ báo <span className="text-red-600 font-bold">Nghỉ</span>: Hệ thống ẩn toàn bộ ca khám ngày đó.</li>
              <li>Báo <span className="text-green-600 font-bold">Làm thêm</span>: Mở thêm ca khám nếu ngày đó vốn dĩ là ngày nghỉ.</li>
            </ul>
          </div>
        </div>
      </div>
    </Modal>
  );
};
