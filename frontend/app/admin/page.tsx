import { ROUTES } from "@/routes/nav.routes";
import {
  Calendar,
  Clock,
  TrendingUp,
  Users,
  UserCog,
  ClipboardList,
  CheckCircle2,
  AlertCircle,
  CreditCard,
  ArrowUpRight,
  CalendarPlus,
  Search,
  PhoneCall,
  FileText,
  Activity,
} from "lucide-react";

const statCards = [
  {
    title: "Lịch hẹn hôm nay",
    value: "24",
    change: "+12%",
    changeType: "up",
    icon: Calendar,
    gradient: "from-blue-500 to-blue-600",
    bg: "bg-blue-50",
    iconColor: "text-blue-600",
  },
  {
    title: "Bệnh nhân mới (tháng)",
    value: "156",
    change: "+8%",
    changeType: "up",
    icon: Users,
    gradient: "from-emerald-500 to-teal-600",
    bg: "bg-emerald-50",
    iconColor: "text-emerald-600",
  },

  {
    title: "Tài khoản hoạt động",
    value: "42",
    change: "+3",
    changeType: "up",
    icon: UserCog,
    gradient: "from-sky-500 to-cyan-500",
    bg: "bg-sky-50",
    iconColor: "text-sky-600",
  },
  {
    title: "EMR chờ phát thuốc",
    value: "7",
    change: "Cần xử lý",
    changeType: "warn",
    icon: ClipboardList,
    gradient: "from-rose-500 to-pink-500",
    bg: "bg-rose-50",
    iconColor: "text-rose-500",
  },
];

const todayAppointments = [
  {
    name: "Nguyễn Văn An",
    time: "08:00",
    doctor: "BS. Nguyễn Thu Hà",
    status: "Đã xác nhận",
  },
  {
    name: "Trần Thị Bình",
    time: "08:30",
    doctor: "BS. Lê Văn Đức",
    status: "Chờ xác nhận",
  },
  {
    name: "Lê Hữu Cường",
    time: "09:00",
    doctor: "BS. Nguyễn Thu Hà",
    status: "Đã hủy",
  },
];

const statusStyle: Record<string, string> = {
  "Đã xác nhận": "bg-emerald-100 text-emerald-700",
  "Chờ xác nhận": "bg-amber-100 text-amber-700",
  "Đã hủy": "bg-red-100 text-red-600",
};

const todayDoctors = [
  {
    name: "BS. Nguyễn Thu Hà",
    specialty: "Tai mũi họng",
    patients: 12,
    available: true,
  },
  
];

const pendingEMR = [
  {
    patient: "Trần Thị Bình",
    doctor: "BS. Lê Văn Đức",
    time: "08:30",
    diagnosis: "Viêm amidan",
  },
  {
    patient: "Nguyễn Văn An",
    doctor: "BS. Nguyễn Thu Hà",
    time: "08:00",
    diagnosis: "Viêm xoang mãn",
  },
  {
    patient: "Lê Hữu Cường",
    doctor: "BS. Nguyễn Thu Hà",
    time: "09:00",
    diagnosis: "Ù tai",
  },
];

function AdminDashboard() {
  const now = new Date();
  const dateStr = now.toLocaleDateString("vi-VN", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-50 via-blue-50/30 to-cyan-50/20">
      {/* Page Header */}
      <div className="mb-8">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-1">
              Tổng quan Phòng khám
            </h1>
            <p className="text-gray-500 flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-500" />
              <span className="capitalize">{dateStr}</span>
            </p>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 bg-emerald-50 border border-emerald-200 rounded-xl">
            <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
            <span className="text-sm font-medium text-emerald-700">
              Hệ thống đang hoạt động
            </span>
          </div>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        {statCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <div
              key={i}
              className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 xl:col-span-1 col-span-1"
            >
              <div className="flex items-center justify-between mb-3">
                <div
                  className={`w-10 h-10 ${card.bg} rounded-xl flex items-center justify-center`}
                >
                  <Icon className={`w-5 h-5 ${card.iconColor}`} />
                </div>
                <span
                  className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                    card.changeType === "up"
                      ? "bg-emerald-50 text-emerald-600"
                      : card.changeType === "down"
                        ? "bg-red-50 text-red-500"
                        : "bg-amber-50 text-amber-600"
                  }`}
                >
                  {card.changeType === "up" && "↑ "}
                  {card.changeType === "down" && "↓ "}
                  {card.change}
                </span>
              </div>
              <p className="text-2xl font-bold text-gray-800 mb-0.5">
                {card.value}
              </p>
              <p className="text-xs text-gray-500 font-medium">{card.title}</p>
            </div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          {
            label: "Quản lý lịch hẹn",
            icon: CalendarPlus,
            color: "bg-blue-600 hover:bg-blue-700",
            href: ROUTES.ADMIN_BOOKING,
          },
          {
            label: "Quản lý ca khám",
            icon: PhoneCall,
            color: "bg-orange-500 hover:bg-orange-600",
            href: ROUTES.ADMIN_SCHEDULE,
          },
          {
            label: "Bệnh nhân",
            icon: Search,
            color: "bg-teal-600 hover:bg-teal-700",
            href: ROUTES.ADMIN_PATIENTS,
          },
          {
            label: "Lịch sử thanh toán",
            icon: CreditCard,
            color: "bg-violet-600 hover:bg-violet-700",
            href: ROUTES.ADMIN_DEPOSIT,
          },
          
        ].map((action, i) => {
          const Icon = action.icon;
          return (
            <a
              key={i}
              href={action.href}
              className={`${action.color} text-white rounded-2xl p-4 flex items-center gap-3 transition-all duration-200 shadow-sm hover:shadow-md hover:-translate-y-0.5 group`}
            >
              <div className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center">
                <Icon className="w-5 h-5" />
              </div>
              <span className="font-semibold text-sm">{action.label}</span>
              <ArrowUpRight className="w-4 h-4 ml-auto opacity-60 group-hover:opacity-100 transition-opacity" />
            </a>
          );
        })}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Today Appointments Table */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-bold text-gray-800">
              Lịch hẹn hôm nay
            </h2>
            <a
              href="/admin/booking/today"
              className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
            >
              Xem tất cả <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left py-2.5 px-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">
                    Bệnh nhân
                  </th>
                  <th className="text-left py-2.5 px-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">
                    Giờ
                  </th>
                  <th className="text-left py-2.5 px-3 text-xs font-semibold text-gray-400 uppercase tracking-wide hidden md:table-cell">
                    Bác sĩ
                  </th>
                  <th className="text-left py-2.5 px-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">
                    Trạng thái
                  </th>
                </tr>
              </thead>
              <tbody>
                {todayAppointments.map((appt, i) => (
                  <tr
                    key={i}
                    className="border-b border-gray-50 hover:bg-blue-50/30 transition-colors"
                  >
                    <td className="py-3.5 px-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 bg-linear-to-br from-blue-400 to-cyan-500 rounded-full flex items-center justify-center text-white font-bold text-xs shrink-0">
                          {appt.name.charAt(0)}
                        </div>
                        <span className="text-sm font-medium text-gray-700">
                          {appt.name}
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-3 text-sm text-gray-600 font-mono">
                      {appt.time}
                    </td>
                    <td className="py-3.5 px-3 text-sm text-gray-500 hidden md:table-cell">
                      {appt.doctor}
                    </td>
                    <td className="py-3.5 px-3">
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${statusStyle[appt.status]}`}
                      >
                        {appt.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Today Doctors */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-bold text-gray-800">
              Bác sĩ trực hôm nay
            </h2>
            <span className="text-xs font-semibold bg-blue-50 text-blue-600 px-2.5 py-1 rounded-full">
              {todayDoctors.length} bác sĩ
            </span>
          </div>
          <div className="space-y-3">
            {todayDoctors.map((doctor, i) => (
              <div
                key={i}
                className="flex items-center gap-3 p-3.5 bg-linear-to-r from-slate-50 to-blue-50/30 rounded-xl border border-gray-100 hover:border-blue-200 transition-all"
              >
                <div className="w-11 h-11 bg-linear-to-br from-blue-500 to-cyan-500 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0">
                  {doctor.name.split(" ").pop()?.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-800 text-sm truncate">
                    {doctor.name}
                  </p>
                  <p className="text-xs text-gray-500">{doctor.specialty}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-lg font-bold text-blue-600">
                    {doctor.patients}
                  </p>
                  <div
                    className={`flex items-center gap-1 justify-end text-xs font-medium ${doctor.available ? "text-emerald-600" : "text-gray-400"}`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${doctor.available ? "bg-emerald-500" : "bg-gray-300"}`}
                    ></span>
                    {doctor.available ? "Sẵn sàng" : "Bận"}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* EMR Pending Section */}
      {/* <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-rose-50 rounded-xl flex items-center justify-center">
              <FileText className="w-5 h-5 text-rose-500" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-800">
                Hồ sơ EMR chờ phát thuốc
              </h2>
              <p className="text-xs text-gray-400">
                Y tá vừa cập nhật — cần xác nhận cấp thuốc
              </p>
            </div>
          </div>
          <a
            href="/admin/emr/pending"
            className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
          >
            Xem tất cả <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {pendingEMR.map((record, i) => (
            <div
              key={i}
              className="border border-amber-200 bg-amber-50/40 rounded-xl p-4 hover:border-amber-300 hover:bg-amber-50 transition-all"
            >
              <div className="flex items-start justify-between mb-2.5">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-linear-to-br from-rose-400 to-pink-500 rounded-full flex items-center justify-center text-white font-bold text-xs">
                    {record.patient.charAt(0)}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800 text-sm">
                      {record.patient}
                    </p>
                    <p className="text-xs text-gray-500">{record.time}</p>
                  </div>
                </div>
                <AlertCircle className="w-4 h-4 text-amber-500 shrink-0" />
              </div>
              <p className="text-xs text-gray-500 mb-1">
                <span className="font-medium text-gray-600">Chẩn đoán: </span>
                {record.diagnosis}
              </p>
              <p className="text-xs text-gray-400 mb-3">{record.doctor}</p>
              <button className="w-full py-2 bg-linear-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Xác nhận cấp thuốc
              </button>
            </div>
          ))}
        </div>
      </div> */}
    </div>
  );
}

export default AdminDashboard;
