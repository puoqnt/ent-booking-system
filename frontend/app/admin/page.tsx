"use client";
import { useAdminDashboard } from "@/hooks/useAdminDashboard";
import {
  Activity,
  Users,
  Calendar,
  CheckCircle2,
  XCircle,
  Clock,
  TrendingUp,
  RefreshCw,
  Loader2,
  AlertCircle,
  Stethoscope,
  CreditCard,
  ArrowRight,
  Bell,
  AlertTriangle,
  Mail,
  UserCog,
} from "lucide-react";
import { formatTimeSlot } from "@/lib/datetime";
import Link from "next/link";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  LineChart,
  Line,
  Legend,
} from "recharts";
import { ROUTES } from "@/routes/nav.routes";

// ─── Helpers
const formatMoney = (amount: number) => amount.toLocaleString("vi-VN") + " đ";

// ─── Status Badge
function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; style: string }> = {
    waiting: {
      label: "Chờ khám",
      style: "bg-amber-100 text-amber-700 border-amber-200",
    },
    confirmed: {
      label: "Đã xác nhận",
      style: "bg-blue-100 text-blue-700 border-blue-200",
    },
    in_progress: {
      label: "Đang khám",
      style: "bg-purple-100 text-purple-700 border-purple-200",
    },
    pending: {
      label: "Chờ xác nhận",
      style: "bg-slate-100 text-slate-600 border-slate-200",
    },
    completed: {
      label: "Hoàn thành",
      style: "bg-emerald-100 text-emerald-700 border-emerald-200",
    },
    cancelled: {
      label: "Đã hủy",
      style: "bg-rose-100 text-rose-700 border-rose-200",
    },
  };

  const config = map[status] ?? {
    label: status,
    style: "bg-slate-100 text-slate-600 border-slate-200",
  };

  return (
    <span
      className={`px-2.5 py-1 text-xs font-semibold rounded-full border ${config.style}`}
    >
      {config.label}
    </span>
  );
}

// ─── KPI Card
interface StatCardProps {
  label: string;
  value: number | string;
  icon: React.ReactNode;
  bgColor: string;
  textColor: string;
  borderColor: string;
  subLabel?: string;
}

function StatCard({
  label,
  value,
  icon,
  bgColor,
  textColor,
  borderColor,
  subLabel,
}: StatCardProps) {
  return (
    <div
      className={`bg-white rounded-xl border ${borderColor} p-4 flex items-center gap-3 shadow-sm hover:shadow-md transition-shadow`}
    >
      <div className={`${bgColor} rounded-lg p-2.5 shrink-0`}>{icon}</div>
      <div className="min-w-0">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide truncate">
          {label}
        </p>
        <p className={`text-xl font-bold ${textColor} mt-0.5 leading-tight`}>
          {value}
        </p>
        {subLabel && (
          <p className="text-[10px] text-slate-400 mt-0.5 truncate">
            {subLabel}
          </p>
        )}
      </div>
    </div>
  );
}

// ─── Donut Chart Colors
const CHART_COLORS = ["#3b82f6", "#f59e0b", "#8b5cf6", "#10b981", "#ef4444"];

// ─── Quick Actions
const QUICK_ACTIONS = [
  {
    label: "Lịch hẹn",
    href: ROUTES.ADMIN_BOOKING,
    icon: <Calendar className="w-4 h-4" />,
    color: "bg-blue-50 text-blue-600 border-blue-100",
  },
  {
    label: "Bệnh nhân",
    href: ROUTES.ADMIN_PATIENTS,
    icon: <Users className="w-4 h-4" />,
    color: "bg-emerald-50 text-emerald-600 border-emerald-100",
  },
  {
    label: "Bác sĩ",
    href: ROUTES.ADMIN_DOCTORS,
    icon: <UserCog className="w-4 h-4" />,
    color: "bg-indigo-50 text-indigo-600 border-indigo-100",
  },
  {
    label: "Lịch làm việc",
    href: ROUTES.ADMIN_SCHEDULE,
    icon: <Clock className="w-4 h-4" />,
    color: "bg-purple-50 text-purple-600 border-purple-100",
  },
  {
    label: "Thanh toán",
    href: ROUTES.ADMIN_HISTORY,
    icon: <CreditCard className="w-4 h-4" />,
    color: "bg-amber-50 text-amber-600 border-amber-100",
  },
];

// ─── Loading Skeleton
function CardSkeleton() {
  return (
    <div className="bg-white rounded-xl border border-slate-100 p-4 h-20 animate-pulse">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-slate-100 rounded-lg shrink-0" />
        <div className="space-y-2 flex-1 min-w-0">
          <div className="w-16 h-2.5 bg-slate-100 rounded" />
          <div className="w-10 h-5 bg-slate-100 rounded" />
        </div>
      </div>
    </div>
  );
}

// ─── Custom Tooltip for Line Chart
interface TooltipPayloadItem {
  name: string;
  value: number | string;
  color: string;
  dataKey: string;
}

interface LineChartTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  label?: string;
}

const LineChartTooltip = ({
  active,
  payload,
  label,
}: LineChartTooltipProps) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-slate-200 rounded-lg shadow-lg p-3 text-xs">
        <p className="font-semibold text-slate-700 mb-1">{label}</p>
        {payload.map((p) => (
          <p key={p.name} style={{ color: p.color }} className="font-medium">
            {p.name}: <span className="font-bold">{p.value}</span>
          </p>
        ))}
      </div>
    );
  }
  return null;
};

// ─── Main Page
export default function AdminDashboard() {
  const {
    stats,
    revenue,
    weeklyRevenue,
    appointmentTrend, // số lịch hẹn theo ngày (7-30 ngày), shape: { date: string, total: number }[]
    emailStats, // { sent: number, failed: number } — thống kê email reminder hôm nay
    liveWaitingRoom,
    alerts,
    isLoading,
    error,
    refetch,
  } = useAdminDashboard();

  const now = new Date();
  const dateStr = now.toLocaleDateString("vi-VN", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const chartData = stats
    ? [
        { name: "Chờ xác nhận", value: stats.pending },
        { name: "Đang chờ", value: stats.waiting },
        { name: "Đang khám", value: stats.inProgress },
        { name: "Hoàn thành", value: stats.completed },
        { name: "Hủy", value: stats.cancelled },
      ].filter((d) => d.value > 0)
    : [];

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-50 via-blue-50/30 to-cyan-50/20 rounded-md p-4 md:p-6 space-y-6">
      {/* ── Header ── */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-1">
            Tổng quan Phòng khám
          </h1>
          <p className="text-gray-500 flex items-center gap-2 text-sm">
            <Activity className="w-4 h-4 text-emerald-500" />
            <span className="capitalize">{dateStr}</span>
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-4 py-2 bg-emerald-50 border border-emerald-200 rounded-xl">
            <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
            <span className="text-sm font-medium text-emerald-700">
              Hệ thống đang hoạt động
            </span>
          </div>
          <button
            onClick={refetch}
            disabled={isLoading}
            className="p-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 transition-colors disabled:opacity-50"
            title="Làm mới dữ liệu"
          >
            <RefreshCw
              className={`w-4 h-4 text-slate-600 ${isLoading ? "animate-spin" : ""}`}
            />
          </button>
        </div>
      </div>

      {/* ── Error Banner ── */}
      {error && (
        <div className="flex items-center gap-3 p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-700">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span className="text-sm font-medium">{error}</span>
          <button
            onClick={refetch}
            className="ml-auto text-xs font-bold underline hover:no-underline"
          >
            Thử lại
          </button>
        </div>
      )}

      {/* ── KPI Cards ── */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {isLoading && !stats ? (
          Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)
        ) : stats ? (
          <>
            <StatCard
              label="Tổng lịch"
              value={stats.total}
              icon={<Calendar className="w-4 h-4 text-blue-600" />}
              bgColor="bg-blue-50"
              textColor="text-blue-700"
              borderColor="border-blue-100"
            />
            <StatCard
              label="Đang chờ"
              value={stats.waiting + stats.pending}
              icon={<Clock className="w-4 h-4 text-amber-600" />}
              bgColor="bg-amber-50"
              textColor="text-amber-700"
              borderColor="border-amber-100"
              subLabel={`${stats.pending} chờ xác nhận`}
            />
            <StatCard
              label="Đang khám"
              value={stats.inProgress}
              icon={<Stethoscope className="w-4 h-4 text-purple-600" />}
              bgColor="bg-purple-50"
              textColor="text-purple-700"
              borderColor="border-purple-100"
            />
            <StatCard
              label="Hoàn thành"
              value={stats.completed}
              icon={<CheckCircle2 className="w-4 h-4 text-emerald-600" />}
              bgColor="bg-emerald-50"
              textColor="text-emerald-700"
              borderColor="border-emerald-100"
            />
            <StatCard
              label="BN mới hôm nay"
              value={stats.newPatientsToday}
              icon={<Users className="w-4 h-4 text-sky-600" />}
              bgColor="bg-sky-50"
              textColor="text-sky-700"
              borderColor="border-sky-100"
            />
            <StatCard
              label="Hủy lịch"
              value={stats.cancelled}
              icon={<XCircle className="w-4 h-4 text-rose-600" />}
              bgColor="bg-rose-50"
              textColor="text-rose-700"
              borderColor="border-rose-100"
            />
          </>
        ) : null}
      </div>

      {/* Live Waiting Room + Alerts + Email Stats ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Live Waiting Room */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-slate-800 flex items-center gap-2">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500" />
              </span>
              Danh sách bệnh nhân hôm nay
            </h3>
            <Link
              href={ROUTES.ADMIN_BOOKING}
              className="text-sm font-medium text-blue-600 hover:underline"
            >
              Xem tất cả
            </Link>
          </div>

          <div className="overflow-x-auto overflow-y-auto max-h-[320px] scrollbar-thin scrollbar-thumb-slate-200">
            <table className="w-full text-sm text-left relative">
              <thead className="text-xs text-slate-500 uppercase bg-slate-50 sticky top-0 z-10 shadow-sm">
                <tr>
                  <th className="px-4 py-3 rounded-tl-lg">Bệnh nhân</th>
                  <th className="px-4 py-3">Giờ hẹn</th>
                  <th className="px-4 py-3">Lý do khám</th>
                  <th className="px-4 py-3 text-right rounded-tr-lg">
                    Trạng thái
                  </th>
                </tr>
              </thead>
              <tbody>
                {isLoading &&
                (!liveWaitingRoom || liveWaitingRoom.length === 0) ? (
                  <tr>
                    <td colSpan={4} className="text-center py-8 text-slate-400">
                      <Loader2 className="w-5 h-5 animate-spin mx-auto" />
                    </td>
                  </tr>
                ) : !liveWaitingRoom || liveWaitingRoom.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="text-center py-8">
                      <div className="flex flex-col items-center gap-2 text-slate-400">
                        <CheckCircle2 className="w-7 h-7 text-emerald-300" />
                        <span className="text-sm">
                          Hôm nay chưa có bệnh nhân nào
                        </span>
                      </div>
                    </td>
                  </tr>
                ) : (
                  liveWaitingRoom.map((apt) => {
                    const dateObj = new Date(
                      apt.timeSlot?.slotDate || new Date(),
                    );
                    const dateFormatted = dateObj.toLocaleDateString("vi-VN", {
                      day: "2-digit",
                      month: "2-digit",
                      year: "numeric",
                    });

                    return (
                      <tr
                        key={apt.id}
                        className="border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors"
                      >
                        <td className="px-4 py-3 font-medium text-slate-900">
                          {apt.patient?.fullName || "Bệnh nhân"}
                        </td>
                        <td className="px-4 py-3 text-slate-600 font-mono text-xs">
                          {dateFormatted}
                          <br />
                          {formatTimeSlot(apt.timeSlot?.startTime)} –{" "}
                          {formatTimeSlot(apt.timeSlot?.endTime)}
                        </td>
                        <td className="px-4 py-3 text-slate-600 text-xs">
                          {apt.symptoms ? (
                            <span className="line-clamp-2 max-w-[150px]">
                              {apt.symptoms}
                            </span>
                          ) : (
                            <span className="italic text-slate-400">
                              Không có
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <StatusBadge status={apt.status} />
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right column: Alerts + Email Stats */}
        <div className="flex flex-col gap-4">
          {/* Email Reminder Stats */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-blue-50 rounded-lg">
                <Mail className="w-4 h-4 text-blue-600" />
              </div>
              <h3 className="font-semibold text-slate-800 text-sm">
                Email nhắc lịch hôm nay
              </h3>
            </div>
            {isLoading && !emailStats ? (
              <div className="space-y-2">
                <div className="h-4 bg-slate-100 rounded animate-pulse w-3/4" />
                <div className="h-4 bg-slate-100 rounded animate-pulse w-1/2" />
              </div>
            ) : emailStats ? (
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-emerald-50 border border-emerald-100 rounded-lg p-3 text-center">
                  <p className="text-2xl font-bold text-emerald-700">
                    {emailStats.sent}
                  </p>
                  <p className="text-xs text-emerald-600 font-medium mt-0.5">
                    Đã gửi
                  </p>
                </div>
                <div className="bg-rose-50 border border-rose-100 rounded-lg p-3 text-center">
                  <p className="text-2xl font-bold text-rose-600">
                    {emailStats.failed}
                  </p>
                  <p className="text-xs text-rose-500 font-medium mt-0.5">
                    Thất bại
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-sm text-slate-400 text-center py-2">
                Chưa có dữ liệu
              </p>
            )}
          </div>

          {/* Operational Alerts */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 flex-1 flex flex-col">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-rose-50 rounded-lg">
                <Bell className="w-4 h-4 text-rose-600" />
              </div>
              <h3 className="font-semibold text-slate-800 text-sm">
                Cảnh báo vận hành
              </h3>
            </div>

            <div className="flex-1 flex flex-col gap-2.5">
              {isLoading && (!alerts || alerts.length === 0) ? (
                <div className="h-16 bg-slate-50 rounded-xl animate-pulse" />
              ) : !alerts || alerts.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-4 border border-dashed border-slate-200 rounded-xl">
                  <CheckCircle2 className="w-7 h-7 text-emerald-400 mb-2" />
                  <p className="text-sm font-medium text-slate-600">
                    Hệ thống ổn định
                  </p>
                  <p className="text-xs text-slate-400">
                    Không có cảnh báo nào
                  </p>
                </div>
              ) : (
                alerts.map((alert) => (
                  <div
                    key={alert.id}
                    className={`p-3 rounded-xl border flex items-start gap-2.5 ${
                      alert.type === "danger"
                        ? "bg-rose-50 border-rose-100 text-rose-800"
                        : alert.type === "warning"
                          ? "bg-amber-50 border-amber-100 text-amber-800"
                          : "bg-blue-50 border-blue-100 text-blue-800"
                    }`}
                  >
                    <AlertTriangle
                      className={`w-4 h-4 shrink-0 mt-0.5 ${
                        alert.type === "danger"
                          ? "text-rose-600"
                          : alert.type === "warning"
                            ? "text-amber-600"
                            : "text-blue-600"
                      }`}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium leading-tight mb-1">
                        {alert.message}
                      </p>
                      {alert.actionText && alert.actionHref && (
                        <Link
                          href={alert.actionHref}
                          className="text-xs font-bold underline hover:no-underline"
                        >
                          {alert.actionText}
                        </Link>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Revenue + Donut + Quick Actions ── */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Revenue Card */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 lg:col-span-2 flex flex-col">
          <div className="flex items-center gap-3 mb-5">
            <div className="p-2 bg-emerald-50 rounded-lg">
              <TrendingUp className="w-5 h-5 text-emerald-600" />
            </div>
            <h3 className="font-bold text-slate-800">
              Doanh thu & Xu hướng (7 ngày)
            </h3>
          </div>
          <div className="flex-1 flex flex-col justify-between">
            {isLoading && !revenue ? (
              <div className="space-y-3 mb-6">
                <div className="w-40 h-8 bg-slate-100 rounded animate-pulse" />
                <div className="w-28 h-4 bg-slate-100 rounded animate-pulse" />
              </div>
            ) : revenue ? (
              <div className="mb-6">
                <p className="text-3xl font-bold text-emerald-700 mb-1">
                  {formatMoney(revenue.totalAmount)}
                </p>
                <p className="text-sm text-slate-500">
                  Hôm nay ({revenue.totalTransactions} giao dịch thành công)
                </p>
              </div>
            ) : null}
            {weeklyRevenue && weeklyRevenue.length > 0 ? (
              <div className="mt-auto">
                <ResponsiveContainer width="100%" height={160}>
                  <BarChart
                    data={weeklyRevenue}
                    margin={{ top: 10, right: 0, left: -20, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="#f1f5f9"
                    />
                    <XAxis
                      dataKey="shortDate"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 11, fill: "#64748b" }}
                      dy={10}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 11, fill: "#64748b" }}
                      tickFormatter={(v) =>
                        v === 0 ? "0" : (v / 1000).toLocaleString("vi-VN") + "k"
                      }
                    />
                    <Tooltip
                      cursor={{ fill: "#f8fafc" }}
                      formatter={(value) => [
                        formatMoney(Number(value) || 0),
                        "Doanh thu",
                      ]}
                      labelStyle={{ color: "#0f172a", fontWeight: 600 }}
                      contentStyle={{
                        borderRadius: "8px",
                        border: "1px solid #e2e8f0",
                        boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                      }}
                    />
                    <Bar
                      dataKey="amount"
                      fill="#10b981"
                      radius={[4, 4, 0, 0]}
                      maxBarSize={40}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              !isLoading && (
                <div className="h-[160px] flex items-center justify-center text-slate-400 text-sm mt-auto border-t border-slate-100 pt-4">
                  Chưa có dữ liệu doanh thu 7 ngày qua
                </div>
              )
            )}
          </div>
        </div>

        {/* Donut Chart */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
          <h3 className="font-bold text-slate-800 mb-4">Phân bổ trạng thái</h3>
          {isLoading && !stats ? (
            <div className="h-36 flex items-center justify-center">
              <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
            </div>
          ) : chartData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={130}>
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={38}
                    outerRadius={60}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {chartData.map((_, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={CHART_COLORS[index % CHART_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value, name) => [value, name]}
                    contentStyle={{ fontSize: 12, borderRadius: 8 }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2">
                {chartData.map((entry, index) => (
                  <div key={entry.name} className="flex items-center gap-1.5">
                    <div
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{
                        backgroundColor:
                          CHART_COLORS[index % CHART_COLORS.length],
                      }}
                    />
                    <span className="text-[11px] text-slate-600">
                      {entry.name}: {entry.value}
                    </span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="h-36 flex items-center justify-center text-slate-400 text-sm">
              Chưa có dữ liệu hôm nay
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
          <h3 className="font-bold text-slate-800 mb-4">Truy cập nhanh</h3>
          <div className="space-y-2">
            {QUICK_ACTIONS.map((action) => (
              <Link
                key={action.href}
                href={action.href}
                className={`flex items-center gap-2.5 p-2.5 rounded-lg border ${action.color} hover:opacity-80 transition-opacity`}
              >
                {action.icon}
                <span className="text-sm font-semibold">{action.label}</span>
                <ArrowRight className="w-3.5 h-3.5 ml-auto" />
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Line Chart Lịch hẹn theo ngày ── */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-50 rounded-lg">
              <Calendar className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800">
                Xu hướng lịch hẹn (30 ngày gần nhất)
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Số lượng lịch hẹn được tạo mỗi ngày
              </p>
            </div>
          </div>
          {appointmentTrend && appointmentTrend.length > 0 && (
            <Link
              href={ROUTES.ADMIN_BOOKING}
              className="text-sm font-medium text-blue-600 hover:underline"
            >
              Xem tất cả
            </Link>
          )}
        </div>

        {isLoading && !appointmentTrend ? (
          <div className="h-48 flex items-center justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
          </div>
        ) : appointmentTrend && appointmentTrend.length > 0 ? (
          <ResponsiveContainer width="100%" height={200}>
            <LineChart
              data={appointmentTrend}
              margin={{ top: 5, right: 10, left: -20, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#f1f5f9"
              />
              <XAxis
                dataKey="date"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 11, fill: "#94a3b8" }}
                dy={8}
                interval="preserveStartEnd"
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 11, fill: "#94a3b8" }}
                allowDecimals={false}
              />
              <Tooltip content={<LineChartTooltip />} />
              <Line
                type="monotone"
                dataKey="total"
                name="Lịch hẹn"
                stroke="#3b82f6"
                strokeWidth={2.5}
                dot={false}
                activeDot={{ r: 5, fill: "#3b82f6", strokeWidth: 0 }}
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-48 flex items-center justify-center text-slate-400 text-sm border border-dashed border-slate-200 rounded-xl">
            Chưa có dữ liệu lịch hẹn 30 ngày qua
          </div>
        )}
      </div>
    </div>
  );
}
