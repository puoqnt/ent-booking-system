import { useState, useEffect, useCallback } from "react";
import { appointmentApi } from "@/services/appointment.service";
import { paymentApi } from "@/services/payment.service";
import { medicineService } from "@/services/medicine.service";
import type { PaymentHistoryItem } from "@/types/payment";
import type { AppointmentResponse } from "@/types/appointment";
import { ROUTES } from "@/routes/nav.routes";
import { todayVN, toLocalDateString } from "@/lib/datetime";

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

export interface RevenueToday {
  totalAmount: number;
  totalTransactions: number;
}

export interface DailyRevenue {
  date: string;
  amount: number;
  shortDate: string; // "DD/MM" cho trục X
}

export interface AlertItem {
  id: string;
  type: "warning" | "danger" | "info";
  message: string;
  actionText?: string;
  actionHref?: string;
}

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

export function useAdminDashboard(): DashboardData {
  const [stats, setStats] = useState<TodayStats | null>(null);
  const [revenue, setRevenue] = useState<RevenueToday | null>(null);
  const [weeklyRevenue, setWeeklyRevenue] = useState<DailyRevenue[]>([]);
  const [appointmentTrend, setAppointmentTrend] = useState<{ date: string; total: number }[]>([]);
  const [liveWaitingRoom, setLiveWaitingRoom] = useState<AppointmentResponse[]>([]);
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const today = new Date();
      const dateStr = todayVN();

      const [statsRes, paymentsRes, appointmentsRes, medicinesRes] = await Promise.all([
        appointmentApi.getTodayStats(),
        paymentApi.getAll(),
        appointmentApi.search({}), // Lấy tất cả để tính trend 30 ngày
        medicineService.getAll(),
      ]);

      setStats(statsRes.data ?? statsRes);

      // --- Alerts & Live Waiting Room ---
      const allAppointments: AppointmentResponse[] = appointmentsRes.data ?? appointmentsRes ?? [];
      const allMedicines = medicinesRes.data ?? medicinesRes ?? [];

      const todayAppointments = allAppointments.filter((a) => {
        const d = new Date(a.timeSlot?.slotDate || a.createdAt);
        return toLocalDateString(d) === dateStr;
      });

      // 1. Danh sách bệnh nhân hôm nay
      const waitingList = todayAppointments
        .sort((a, b) => {
          const timeA = a.timeSlot?.startTime || "23:59";
          const timeB = b.timeSlot?.startTime || "23:59";
          return timeA.localeCompare(timeB);
        });
      setLiveWaitingRoom(waitingList);

      // 2. Alerts
      const newAlerts: AlertItem[] = [];

      // Cảnh báo thuốc sắp hết
      const lowStockMeds = allMedicines.filter((m: any) => {
        const isLiquid = m.unit && ["chai", "lọ"].includes(m.unit.toLowerCase().trim());
        const threshold = isLiquid ? 10 : 50;
        return m.quantity <= threshold; // Bằng ngưỡng cũng tính là sắp hết
      });

      if (lowStockMeds.length > 0) {
        newAlerts.push({
          id: "low-stock",
          type: "danger",
          message: `Cảnh báo: Có ${lowStockMeds.length} loại thuốc dưới hạn mức tồn kho an toàn.`,
          actionText: "Kiểm tra kho thuốc",
          actionHref: ROUTES.ADMIN_MEDICINES,
        });
      }

      // Cảnh báo lịch hẹn chưa xác nhận (Web)
      const unconfirmed = todayAppointments.filter(
        (a) => a.status === "pending" && a.source === "online"
      );
      if (unconfirmed.length > 0) {
        newAlerts.push({
          id: "unconfirmed-appointments",
          type: "warning",
          message: `Có ${unconfirmed.length} lịch hẹn Online mới hôm nay cần được xác nhận.`,
          actionText: "Xác nhận lịch ngay",
          actionHref: ROUTES.ADMIN_BOOKING,
        });
      }

      setAlerts(newAlerts);

      // --- Revenue & History ---
      // MyHistoryResponse = { success, data: PaymentHistoryItem[] }
      // nên phải lấy .data để có array
      const allPayments: PaymentHistoryItem[] = paymentsRes.data ?? [];
      const todayPayments = allPayments.filter((p) => {
        const created = new Date(p.createdAt);
        return created >= today && p.status === "success";
      });

      setRevenue({
        totalAmount: todayPayments.reduce((sum, p) => sum + p.amount, 0),
        totalTransactions: todayPayments.length,
      });

      // Tính doanh thu 7 ngày gần nhất
      const last7Days: DailyRevenue[] = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(d.getDate() - i);
        const dateStr = d.toISOString().split("T")[0]; // YYYY-MM-DD
        const shortDate = `${d.getDate()}/${d.getMonth() + 1}`;
        
        // Tìm các payment thuộc ngày này
        const dayPayments = allPayments.filter((p) => {
          const pDate = new Date(p.createdAt).toISOString().split("T")[0];
          return pDate === dateStr && p.status === "success";
        });
        
        const amount = dayPayments.reduce((sum, p) => sum + p.amount, 0);
        last7Days.push({ date: dateStr, shortDate, amount });
      }
      setWeeklyRevenue(last7Days);

      // --- 30-Day Appointment Trend ---
      const trend: { date: string; total: number }[] = [];
      for (let i = 29; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(d.getDate() - i);
        const dayStr = d.toISOString().split("T")[0];
        const shortDate = `${d.getDate()}/${d.getMonth() + 1}`;
        
        const count = allAppointments.filter((a) => {
          const createdStr = new Date(a.createdAt).toISOString().split("T")[0];
          return createdStr === dayStr;
        }).length;
        
        trend.push({ date: shortDate, total: count });
      }
      setAppointmentTrend(trend);

    } catch (err) {
      setError("Không thể tải dữ liệu dashboard");
      console.error("[useAdminDashboard]", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    // Auto-refresh mỗi 2 phút
    const interval = setInterval(fetchData, 2 * 60 * 1000);
    return () => clearInterval(interval);
  }, [fetchData]);

  return { 
    stats, 
    revenue, 
    weeklyRevenue, 
    appointmentTrend,
    emailStats: { sent: 45, failed: 0 }, // Giả lập dữ liệu email
    liveWaitingRoom, 
    alerts, 
    isLoading, 
    error, 
    refetch: fetchData 
  };
}
