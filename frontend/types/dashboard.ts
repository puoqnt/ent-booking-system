import type { AppointmentResponse } from "./appointment";

/** Thống kê lịch hẹn trong ngày cho Admin Dashboard */
export interface TodayStats {
  total: number;
  pending: number;
  waiting: number;
  inProgress: number;
  examined: number;
  completed: number;
  cancelled: number;
  newPatientsToday: number;
}

/** Doanh thu trong ngày cho Admin Dashboard */
export interface RevenueToday {
  totalAmount: number;
  totalTransactions: number;
}

/** Doanh thu theo ngày cho biểu đồ 7 ngày */
export interface DailyRevenue {
  date: string;
  amount: number;
  shortDate: string; // "DD/MM" cho trục X
}

/** Cảnh báo hiển thị trên Admin Dashboard */
export interface AlertItem {
  id: string;
  type: "warning" | "danger" | "info";
  message: string;
  actionText?: string;
  actionHref?: string;
}

/** Return type của hook useAdminDashboard */
export interface DashboardData {
  stats: TodayStats | null;
  revenue: RevenueToday | null;
  weeklyRevenue: DailyRevenue[];
  appointmentTrend: { date: string; total: number }[];
  emailStats: { sent: number; failed: number };
  liveWaitingRoom: AppointmentResponse[];
  alerts: AlertItem[];
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
}
