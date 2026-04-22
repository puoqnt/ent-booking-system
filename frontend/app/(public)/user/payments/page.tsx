"use client";
import { useEffect, useState } from "react";
import {
  CreditCard,
  Calendar,
  Clock,
  ArrowRight,
  Loader2,
  Inbox,
  UserCircle2,
  Info,
  FileText,
  Phone,
} from "lucide-react";
import { Drawer, Tooltip } from "antd";
import { paymentApi } from "@/services/payment.service";
import { formatTimeSlot, formatDisplayDate } from "@/lib/datetime";
import { PaymentHistoryItem } from "@/types/payment";
import dayjs from "dayjs";

export default function UserPaymentsPage() {
  const [payments, setPayments] = useState<PaymentHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [selectedPayment, setSelectedPayment] =
    useState<PaymentHistoryItem | null>(null);

  useEffect(() => {
    fetchPayments();
  }, []);

  const fetchPayments = async () => {
    try {
      const res = await paymentApi.getMyHistory();
      if (res.success) {
        setPayments(res.data);
      }
    } catch (error) {
      console.error("Fetch payments error:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case "success":
        return (
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100/50 shadow-xs">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span className="text-[11px] font-medium uppercase tracking-wider">
              Thành công
            </span>
          </div>
        );
      case "pending":
        return (
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-100/50 shadow-xs">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
            <span className="text-[11px] font-medium uppercase tracking-wider">
              Đang chờ
            </span>
          </div>
        );
      case "failed":
      case "cancelled":
        return (
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-100/50 shadow-xs">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
            <span className="text-[11px] font-medium uppercase tracking-wider">
              Thất bại
            </span>
          </div>
        );
      default:
        return (
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-50 text-slate-600 border border-slate-100 italic">
            <span className="text-[11px] font-medium uppercase tracking-wider">
              {status}
            </span>
          </div>
        );
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-md shadow-slate-200/40 border border-slate-100 overflow-hidden animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div className="px-6 py-5 border-b border-gray-100 flex items-center gap-3">
        <div className="flex flex-col items-start gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-100 text-amber-600 rounded-lg">
              <CreditCard size={20} />
            </div>
            <h1 className="text-xl font-bold text-slate-800">
              Lịch sử thanh toán
            </h1>
          </div>
          <p className="text-slate-500 text-sm">
            Tra cứu danh sách đã thanh toán qua hệ thống.
          </p>
        </div>
      </div>

      <div className="p-4 sm:p-8">
        {loading ? (
          <div className="py-24 flex flex-col items-center justify-center text-slate-400 gap-4">
            <Loader2 className="w-10 h-10 animate-spin text-blue-500" />
            <p className="font-medium text-xs tracking-widest uppercase text-slate-500">
              Đang tải dữ liệu...
            </p>
          </div>
        ) : payments.length > 0 ? (
          <>
            {/* Mobile View: Cards */}
            <div className="grid grid-cols-1 gap-4 md:hidden">
              {payments.map((p) => {
                const isSelf =
                  p.appointment?.patient?.userId === p.appointment?.bookedById;
                return (
                  <div
                    key={p.id}
                    className="p-5 bg-white rounded-xl border border-slate-100 shadow-sm transition-all hover:bg-slate-50/30"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex flex-col">
                        <span className="text-[10px] font-medium uppercase text-slate-400 tracking-wider mb-1">
                          Mã lịch hẹn
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-blue-600 font-medium text-sm">
                            #{p.appointment?.appointmentCode}
                          </span>
                          <span
                            className={`text-[9px] px-1.5 py-0.5 rounded-md font-bold uppercase ${isSelf ? "bg-blue-50 text-blue-500" : "bg-purple-50 text-purple-500"}`}
                          >
                            {isSelf ? "Bản thân" : "Đặt hộ"}
                          </span>
                        </div>
                      </div>
                      {getStatusBadge(p.status)}
                    </div>
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div>
                        <span className="text-[10px] font-medium uppercase text-slate-400 tracking-wider block mb-1">
                          Thời gian
                        </span>
                        <span className="text-xs font-medium text-slate-700 block">
                          {dayjs(p.createdAt).format("DD/MM/YYYY")}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {dayjs(p.createdAt).format("HH:mm")}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] font-medium uppercase text-slate-400 tracking-wider block mb-1">
                          Số tiền
                        </span>
                        <span className="text-sm font-semibold text-slate-800">
                          {p.amount.toLocaleString("vi-VN")} đ
                        </span>
                      </div>
                    </div>
                    <div className="pt-3 border-t border-slate-50 flex items-center justify-between">
                      <span className="text-[10px] font-mono font-medium text-slate-400 truncate max-w-[150px]">
                        {p.vnpTxnRef}
                      </span>
                      <button
                        onClick={() => {
                          setSelectedPayment(p);
                          setIsDrawerOpen(true);
                        }}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-600 rounded-lg text-[11px] font-bold hover:bg-blue-600 hover:text-white transition-all active:scale-95"
                      >
                        Chi tiết <ArrowRight size={12} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop View: Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b border-slate-100/60">
                    <th className="text-left py-4 px-4 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                      Mã giao dịch
                    </th>
                    <th className="text-left py-4 px-4 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                      Lịch hẹn
                    </th>
                    <th className="text-left py-4 px-4 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                      Vai trò
                    </th>
                    <th className="text-left py-4 px-4 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                      Thời gian
                    </th>
                    <th className="text-left py-4 px-4 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                      Số tiền
                    </th>
                    <th className="text-center py-4 px-4 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                      Trạng thái
                    </th>
                    <th className="text-right py-4 px-4 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                      Tùy chọn
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50/40">
                  {payments.map((p) => {
                    const isSelf =
                      p.appointment?.patient?.userId ===
                      p.appointment?.bookedById;
                    return (
                      <tr
                        key={p.id}
                        className="group hover:bg-slate-50/30 transition-all duration-200"
                      >
                        <td className="py-5 px-4">
                          <div className="flex flex-col gap-0.5">
                            <span className="font-mono text-xs font-medium text-slate-600 group-hover:text-blue-600 transition-colors uppercase">
                              {p.vnpTxnRef}
                            </span>
                            <span className="text-[10px] text-slate-300 font-medium uppercase group-hover:text-blue-600 transition-colors tracking-tight">
                              VNPay
                            </span>
                          </div>
                        </td>
                        <td className="py-5 px-4">
                          <span className="text-sm font-medium text-slate-700 bg-blue-50/50 px-2 py-0.5 rounded hover:text-blue-700">
                            #{p.appointment?.appointmentCode}
                          </span>
                        </td>
                        <td className="py-5 px-4">
                          <span
                            className={`text-[11px] px-2 py-1 rounded-full font-bold uppercase transition-all duration-300 ${
                              isSelf
                                ? "bg-blue-50 text-blue-600 border border-blue-100/50"
                                : "bg-purple-50 text-purple-600 border border-purple-100/50"
                            }`}
                          >
                            {isSelf ? "Bản thân" : "Đặt hộ"}
                          </span>
                        </td>
                        <td className="py-5 px-4">
                          <div className="flex flex-col gap-0.5 text-sm">
                            <span className="font-medium text-slate-600">
                              {dayjs(p.createdAt).format("DD/MM/YYYY")}
                            </span>
                            <span className="text-[10px] font-medium text-slate-400">
                              {dayjs(p.createdAt).format("HH:mm:ss")}
                            </span>
                          </div>
                        </td>
                        <td className="py-5 px-4 whitespace-nowrap">
                          <span className="text-sm font-semibold text-slate-800 tabular-nums">
                            {p.amount.toLocaleString("vi-VN")}
                            <span className="text-[10px] text-slate-400 ml-1 font-medium">
                              VND
                            </span>
                          </span>
                        </td>
                        <td className="py-5 px-4 text-center">
                          {getStatusBadge(p.status)}
                        </td>
                        <td className="py-5 px-4 text-right">
                          <Tooltip
                            title="Xem chi tiết hồ sơ đơn đặt khám"
                            placement="left"
                            color="#3b82f6"
                          >
                            <button
                              onClick={() => {
                                setSelectedPayment(p);
                                setIsDrawerOpen(true);
                              }}
                              className="inline-flex items-center gap-2 px-4 py-2 bg-slate-50 text-slate-600 hover:bg-blue-600 hover:text-white transition-all duration-300 rounded-xl text-[12px] font-bold border border-slate-100 group/btn shadow-xs active:scale-95"
                            >
                              <FileText
                                size={14}
                                className="transition-transform group-hover/btn:scale-110"
                              />
                            </button>
                          </Tooltip>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <div className="py-24 flex flex-col items-center justify-center text-center">
            <div className="w-20 h-20 bg-slate-50 rounded-2xl flex items-center justify-center mb-6 border border-slate-50">
              <Inbox className="w-8 h-8 text-slate-200" />
            </div>
            <h3 className="text-lg font-semibold text-slate-800 mb-1">
              Chưa có giao dịch nào
            </h3>
            <p className="text-sm text-slate-400 font-medium max-w-[260px] leading-relaxed mx-auto">
              Chi tiết các hóa đơn thanh toán trực tuyến sẽ xuất hiện tại đây.
            </p>
          </div>
        )}
      </div>

      <div className="px-8 py-4 bg-slate-50/50 border-t border-slate-50 flex items-center gap-2.5">
        <div className="w-1.5 h-1.5 rounded-full bg-blue-300" />
        <p className="text-[10px] text-slate-400 font-medium uppercase tracking-widest">
          Thông tin được bảo mật bởi VNPay
        </p>
      </div>

      {/* Appointment Details Drawer (Sheet) */}
      <Drawer
        title={
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
              <FileText size={24} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-800 tracking-tight">
                Chi tiết thông tin
              </h3>
              <p className="text-sm text-slate-400 font-medium">
                Mã lịch hẹn:{" "}
                <span className="text-blue-600 font-mono">
                  #{selectedPayment?.appointment?.appointmentCode}
                </span>
              </p>
              <p className="text-sm text-slate-400 font-medium">
                Mã giao dịch:{" "}
                <span className="text-blue-600 font-mono">
                  #{selectedPayment?.vnpTxnRef}
                </span>
              </p>
            </div>
          </div>
        }
        placement="right"
        onClose={() => setIsDrawerOpen(false)}
        open={isDrawerOpen}
        size="large"
        closeIcon={null}
        extra={
          <button
            onClick={() => setIsDrawerOpen(false)}
            className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400 hover:text-slate-600"
          >
            <Loader2 className="w-5 h-5 opacity-0 absolute" />{" "}
            {/* Placeholder icon to maintain space if needed, better use Close icon */}
            <span className="text-xl font-light">&times;</span>
          </button>
        }
        footer={
          <div className="flex items-center justify-end px-4 py-3">
            <button
              onClick={() => setIsDrawerOpen(false)}
              className="px-6 py-2 bg-slate-100 text-slate-600 font-bold text-sm rounded-xl hover:bg-slate-200 transition-colors"
            >
              Đóng
            </button>
          </div>
        }
      >
        {selectedPayment?.appointment && (
          <div className="space-y-8">
            {/* Appointment Status Info */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div
                  className={`w-3 h-3 rounded-full ${selectedPayment.appointment.status === "confirmed" ? "bg-emerald-500" : "bg-amber-500"} animate-pulse`}
                />
                <span className="text-sm font-bold text-slate-700 uppercase tracking-wide">
                  {selectedPayment.appointment.status === "confirmed"
                    ? "Đã xác nhận"
                    : "Chờ xác nhận"}
                </span>
              </div>
              <span className="text-xs font-medium text-slate-400 italic">
                Cập nhật:{" "}
                {dayjs(
                  selectedPayment.appointment.updatedAt ||
                    selectedPayment.appointment.createdAt,
                ).format("HH:mm DD/MM/YYYY")}
              </span>
            </div>

            {/* Patient Info Section */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-blue-600">
                <UserCircle2 size={18} />
                <h4 className="font-bold text-sm uppercase tracking-wider">
                  Thông tin bệnh nhân
                </h4>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-y-6 gap-x-8 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                <div className="sm:col-span-2">
                  <p className="text-[11px] text-slate-400 font-bold uppercase tracking-widest mb-1">
                    Họ và tên
                  </p>
                  <p className="text-[16px] font-bold text-slate-700 tracking-tight leading-none">
                    {selectedPayment.appointment.patient.fullName}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-400 font-bold uppercase tracking-widest mb-1">
                    Mã bệnh nhân
                  </p>
                  <p className="text-sm font-mono font-bold text-blue-600">
                    {selectedPayment.appointment.patient.patientCode ||
                      "CHƯA CẤP"}
                  </p>
                </div>

                <div className="h-px bg-slate-50 sm:col-span-3" />

                <div>
                  <p className="text-[11px] text-slate-400 font-bold uppercase tracking-widest mb-1">
                    Số điện thoại
                  </p>
                  <div className="flex items-center gap-1.5 text-slate-700 font-semibold">
                    <Phone size={12} className="text-slate-400" />
                    <span className="text-sm">
                      {selectedPayment.appointment.patient.phone}
                    </span>
                  </div>
                </div>
                <div>
                  <p className="text-[11px] text-slate-400 font-bold uppercase tracking-widest mb-1">
                    Giới tính
                  </p>
                  <p className="text-sm font-semibold text-slate-700 uppercase">
                    {selectedPayment.appointment.patient.gender === "male"
                      ? "Nam"
                      : selectedPayment.appointment.patient.gender === "female"
                        ? "Nữ"
                        : "Khác"}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-400 font-bold uppercase tracking-widest mb-1">
                    Ngày sinh
                  </p>
                  <p className="text-sm font-semibold text-slate-700 tabular-nums">
                    {selectedPayment.appointment.patient.dateOfBirth
                      ? dayjs(
                          selectedPayment.appointment.patient.dateOfBirth,
                        ).format("DD/MM/YYYY")
                      : "---"}
                  </p>
                </div>

                <div className="sm:col-span-3">
                  <p className="text-[11px] text-slate-400 font-bold uppercase tracking-widest mb-1">
                    Địa chỉ
                  </p>
                  <p className="text-[13px] font-medium text-slate-600 leading-relaxed italic border-l-2 border-slate-100 pl-3">
                    {selectedPayment.appointment.patient.address ||
                      "Chưa cung cấp địa chỉ chi tiết"}
                  </p>
                </div>
              </div>
            </div>

            {/* Doctor */}
            <div className="space-y-4">
              <div className="bg-emerald-50/30 p-5 rounded-2xl border border-emerald-100/50 space-y-4 group">
                <div className="flex items-center gap-2">
                  <p className="text-[11px] text-slate-400 font-bold uppercase tracking-widest">
                    Bác sĩ phụ trách
                  </p>
                  <p className="text-[16px] font-bold text-slate-800 tracking-tight">
                    {selectedPayment.appointment.timeSlot.doctor.title &&
                      `${selectedPayment.appointment.timeSlot.doctor.title} `}
                    {selectedPayment.appointment.timeSlot.doctor.fullName}
                  </p>
                </div>
              </div>
            </div>

            {/* Day booked info & schedule booked info */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-emerald-600">
                <Calendar size={18} />
                <h4 className="font-bold text-sm uppercase tracking-wider">
                  Ngày muốn đặt và khung giờ{" "}
                </h4>
              </div>
              <div className="bg-emerald-50/30 p-6 rounded-2xl border border-emerald-100/50 space-y-4 group">
                <div className="flex items-center justify-between p-3 px-6 bg-white rounded-xl border border-emerald-100 shadow-sm transition-transform group-hover:-translate-y-0.5">
                  {/* Date */}
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
                      <Calendar size={20} />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[15px] font-bold text-slate-800">
                        {formatDisplayDate(
                          selectedPayment.appointment.timeSlot.slotDate,
                        )}
                      </span>
                      <span className="text-[13px] font-medium text-slate-400">
                        Ngày hẹn
                      </span>
                    </div>
                  </div>
                  <div className="h-8 w-px bg-slate-100" />
                  {/* Time */}
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                      <Clock size={20} strokeWidth={2.5} />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[15px] font-bold text-slate-800 whitespace-nowrap">
                        {formatTimeSlot(
                          selectedPayment.appointment.timeSlot.startTime,
                        )}{" "}
                        -{" "}
                        {formatTimeSlot(
                          selectedPayment.appointment.timeSlot.endTime,
                        )}
                      </span>
                      <span className="text-[13px] font-medium text-slate-400">
                        {selectedPayment.appointment.timeSlot.session ===
                        "morning"
                          ? "Buổi sáng"
                          : selectedPayment.appointment.timeSlot.session ===
                              "afternoon"
                            ? "Buổi chiều"
                            : ""}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Symptoms Section */}
            <div className="space-y-4 pb-4">
              <div className="flex items-center gap-2 text-slate-600">
                <Info size={18} />
                <h4 className="font-bold text-sm uppercase tracking-wider">
                  Lý do khám / Triệu chứng
                </h4>
              </div>
              <div className="p-5 bg-slate-50 border border-slate-100 rounded-2xl">
                <p className="text-[15px] text-slate-700 italic leading-relaxed">
                  {selectedPayment.appointment.symptoms ||
                    "Không có ghi chú triệu chứng đặc biệt khi đăng ký."}
                </p>
              </div>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
}
