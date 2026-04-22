"use client";

import { useState, useEffect, useCallback } from "react";
import { appointmentApi } from "@/services/appointment.service";
import { paymentApi } from "@/services/payment.service";
import { auditLogApi } from "@/services/audit-log.service";
import { AppointmentResponse } from "@/types/appointment";
import { PaymentHistoryItem } from "@/types/payment";
import { AuditLogRecord } from "@/types/audit-log";

export type HistoryTab = "payments" | "audit";

export function useAdminHistory() {
  const [activeTab, setActiveTab] = useState<HistoryTab>("payments");
  const [dateFilter, setDateFilter] = useState("month"); // Mặc định xem trong tháng


  const [payments, setPayments] = useState<PaymentHistoryItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogRecord[]>([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      if (activeTab === "payments") {
        const res = await paymentApi.getAll();
        setPayments(res.data || []);
      } else if (activeTab === "audit") {
        const res = await auditLogApi.getAll({ limit: 100 });
        setAuditLogs(res.data || []);
      }
    } catch (err: unknown) {
      console.error(`[History Fetch Error - ${activeTab}]:`, err);
      setError(
        "Không thể tải dữ liệu liên quan. Vui lòng kiểm tra lại kết nối.",
      );
    } finally {
      setLoading(false);
    }
  }, [activeTab, dateFilter]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return {
    activeTab,
    setActiveTab,
    dateFilter,
    setDateFilter,

    payments,
    auditLogs,
    loading,
    error,
    refresh: fetchData,
  };
}
