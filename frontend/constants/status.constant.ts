export const BOOKING_STATUS_CONFIG: Record<
  string,
  {
    label: string;
    badgeCls: string;
    chartColor: string;
    kpi: {
      bg: string;
      text: string;
      border: string;
    };
  }
> = {
  pending: {
    label: "Chờ xác nhận",
    badgeCls: "bg-amber-50 text-amber-700 border-amber-200",
    chartColor: "#f59e0b", // Amber 500
    kpi: {
      bg: "bg-amber-50",
      text: "text-amber-700",
      border: "border-amber-100",
    },
  },
  confirmed: {
    label: "Đã xác nhận",
    badgeCls: "bg-blue-50 text-blue-700 border-blue-200",
    chartColor: "#3b82f6", // Blue 500
    kpi: {
      bg: "bg-blue-50",
      text: "text-blue-700",
      border: "border-blue-100",
    },
  },
  waiting: {
    label: "Chờ khám",
    badgeCls: "bg-indigo-600 text-white border-indigo-700 shadow-sm",
    chartColor: "#4f46e5", // Indigo 600
    kpi: {
      bg: "bg-indigo-50",
      text: "text-indigo-700",
      border: "border-indigo-100",
    },
  },
  in_progress: {
    label: "Đang khám",
    badgeCls:
      "bg-emerald-500 text-white border-emerald-600 shadow-sm animate-pulse",
    chartColor: "#10b981", // Emerald 500
    kpi: {
      bg: "bg-emerald-50",
      text: "text-emerald-700",
      border: "border-emerald-100",
    },
  },
  examined: {
    label: "Chờ phát thuốc",
    badgeCls: "bg-violet-50 text-violet-700 border-violet-200",
    chartColor: "#8b5cf6", // Violet 500
    kpi: {
      bg: "bg-violet-50",
      text: "text-violet-700",
      border: "border-violet-100",
    },
  },
  completed: {
    label: "Hoàn thành",
    badgeCls: "bg-emerald-50 text-emerald-700 border-emerald-200",
    chartColor: "#059669", // Emerald 600
    kpi: {
      bg: "bg-emerald-50",
      text: "text-emerald-700",
      border: "border-emerald-100",
    },
  },
  cancelled: {
    label: "Đã hủy",
    badgeCls: "bg-red-50 text-red-500 border-red-200",
    chartColor: "#ef4444", // Red 500
    kpi: {
      bg: "bg-rose-50",
      text: "text-rose-700",
      border: "border-rose-100",
    },
  },
};

export const DEFAULT_STATUS_CONFIG = {
  label: "Không xác định",
  badgeCls: "bg-slate-100 text-slate-600 border-slate-200",
  chartColor: "#94a3b8", // Slate 400
  kpi: {
    bg: "bg-slate-50",
    text: "text-slate-700",
    border: "border-slate-100",
  },
};
