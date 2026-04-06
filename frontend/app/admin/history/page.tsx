"use client";
import { useState } from "react";
import { BarChart3, Calendar, CreditCard, ScrollText, ChevronDown } from "lucide-react";

type HistoryTab = "appointments" | "payments" | "audit";

const apptHistory = [
  { id: "1", patient: "Nguyễn Văn An", doctor: "BS. Nguyễn Thu Hà", date: "02/04/2026", time: "08:00", status: "COMPLETED", reason: "" },
  { id: "2", patient: "Trần Thị Bình", doctor: "BS. Lê Văn Đức", date: "02/04/2026", time: "08:30", status: "CONFIRMED", reason: "" },
  { id: "3", patient: "Vũ Thị Phương", doctor: "BS. Phạm Minh Tuấn", date: "01/04/2026", time: "10:30", status: "CANCELLED", reason: "Bệnh nhân bận" },
];

const payments = [
  { id: "1", patient: "Nguyễn Văn An", amount: "200,000đ", method: "VNPay", type: "Cọc", status: "SUCCESS", date: "01/04/2026" },
  { id: "2", patient: "Trần Thị Bình", amount: "200,000đ", method: "Tiền mặt", type: "Cọc", status: "SUCCESS", date: "02/04/2026" },
  { id: "3", patient: "Vũ Thị Phương", amount: "200,000đ", method: "VNPay", type: "Hoàn cọc", status: "REFUNDED", date: "01/04/2026" },
];

const auditLogs = [
  { id: "1", actor: "Admin", action: "Tạo lịch hẹn", target: "BN Nguyễn Văn An", time: "08:05 02/04/2026" },
  { id: "2", actor: "Lễ tân Trần Thị Lễ Tân", action: "Hủy lịch hẹn", target: "BN Vũ Thị Phương", time: "10:45 01/04/2026" },
  { id: "3", actor: "Admin", action: "Mở khóa tài khoản", target: "User Lê Văn Nhân Viên", time: "09:00 30/03/2026" },
];

const statusStyle: Record<string, string> = {
  COMPLETED: "bg-emerald-100 text-emerald-700",
  CONFIRMED: "bg-blue-100 text-blue-700",
  CANCELLED: "bg-red-100 text-red-600",
  SUCCESS: "bg-emerald-100 text-emerald-700",
  REFUNDED: "bg-amber-100 text-amber-700",
};

const statusLabel: Record<string, string> = {
  COMPLETED: "Hoàn thành", CONFIRMED: "Đã xác nhận", CANCELLED: "Đã hủy",
  SUCCESS: "Thành công", REFUNDED: "Đã hoàn",
};

export default function HistoryPage() {
  const [activeTab, setActiveTab] = useState<HistoryTab>("appointments");
  const [dateFilter, setDateFilter] = useState("today");

  const tabs = [
    { key: "appointments" as const, label: "Lịch hẹn", icon: Calendar },
    { key: "payments" as const, label: "Thanh toán", icon: CreditCard },
    { key: "audit" as const, label: "Nhật ký", icon: ScrollText },
  ];

  return (
    <div className="min-h-screen">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-violet-100 rounded-xl flex items-center justify-center">
            <BarChart3 className="w-5 h-5 text-violet-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Lịch sử & Kế toán</h1>
            <p className="text-sm text-gray-500">Tra cứu lịch sử đặt lịch, thanh toán và nhật ký hệ thống</p>
          </div>
        </div>
        <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-600 cursor-pointer hover:border-violet-300">
          <Calendar className="w-4 h-4 text-gray-400" />
          <select value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} className="outline-none bg-transparent">
            <option value="today">Hôm nay</option>
            <option value="week">Tuần này</option>
            <option value="month">Tháng này</option>
          </select>
          <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: "Lượt khám hôm nay", value: apptHistory.length, color: "text-blue-600" },
          { label: "Doanh thu hôm nay", value: "400K", color: "text-emerald-600" },
          { label: "Đã hủy hôm nay", value: apptHistory.filter(a => a.status === "CANCELLED").length, color: "text-red-500" },
        ].map((s, i) => (
          <div key={i} className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
        {/* Tabs */}
        <div className="flex border-b border-gray-100 px-2 pt-2">
          {tabs.map(({ key, label, icon: Icon }) => (
            <button key={key} onClick={() => setActiveTab(key)}
              className={`flex items-center gap-2 px-5 py-3 text-sm font-medium rounded-t-xl border-b-2 transition-colors ${activeTab === key ? "border-violet-600 text-violet-600 bg-violet-50/50" : "border-transparent text-gray-500 hover:text-gray-700"}`}>
              <Icon className="w-4 h-4" /> {label}
            </button>
          ))}
        </div>

        {/* Appointments Tab */}
        {activeTab === "appointments" && (
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/50">
                {["Bệnh nhân", "Bác sĩ", "Ngày / Giờ", "Trạng thái", "Lý do hủy"].map((h) => (
                  <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {apptHistory.map((a) => (
                <tr key={a.id} className="border-b border-gray-50 hover:bg-violet-50/10">
                  <td className="px-5 py-3.5 text-sm font-medium text-gray-800">{a.patient}</td>
                  <td className="px-4 py-3.5 text-sm text-gray-500">{a.doctor}</td>
                  <td className="px-4 py-3.5 text-sm text-gray-500">{a.date} <span className="font-mono text-gray-700">{a.time}</span></td>
                  <td className="px-4 py-3.5"><span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${statusStyle[a.status]}`}>{statusLabel[a.status]}</span></td>
                  <td className="px-4 py-3.5 text-sm text-gray-400 italic">{a.reason || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {/* Payments Tab */}
        {activeTab === "payments" && (
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/50">
                {["Bệnh nhân", "Số tiền", "Phương thức", "Loại", "Trạng thái", "Ngày"].map((h) => (
                  <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {payments.map((p) => (
                <tr key={p.id} className="border-b border-gray-50 hover:bg-violet-50/10">
                  <td className="px-5 py-3.5 text-sm font-medium text-gray-800">{p.patient}</td>
                  <td className="px-4 py-3.5 text-sm font-bold text-emerald-600">{p.amount}</td>
                  <td className="px-4 py-3.5 text-sm text-gray-500">{p.method}</td>
                  <td className="px-4 py-3.5"><span className="text-xs bg-gray-100 text-gray-600 font-medium px-2.5 py-1 rounded-full">{p.type}</span></td>
                  <td className="px-4 py-3.5"><span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${statusStyle[p.status]}`}>{statusLabel[p.status]}</span></td>
                  <td className="px-4 py-3.5 text-sm text-gray-400">{p.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {/* Audit Tab */}
        {activeTab === "audit" && (
          <div className="divide-y divide-gray-50">
            {auditLogs.map((log) => (
              <div key={log.id} className="flex items-start gap-4 px-5 py-4 hover:bg-gray-50/50">
                <div className="w-8 h-8 bg-slate-100 rounded-full flex items-center justify-center shrink-0">
                  <ScrollText className="w-4 h-4 text-slate-500" />
                </div>
                <div className="flex-1">
                  <p className="text-sm text-gray-800">
                    <span className="font-semibold">{log.actor}</span>
                    <span className="text-gray-500"> đã </span>
                    <span className="text-violet-700 font-medium">{log.action}</span>
                    <span className="text-gray-500"> — </span>
                    <span className="text-gray-600">{log.target}</span>
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">{log.time}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
