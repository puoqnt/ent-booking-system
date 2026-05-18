"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { paymentApi } from "@/services/payment.service";
import { PaymentHistoryItem } from "@/types/payment";
import dayjs from "dayjs";

export function useAdminHistory() {
  const [allPayments, setAllPayments] = useState<PaymentHistoryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [search, setSearch] = useState("");
  const [dateFilter, setDateFilter] = useState("today"); // today | week | month | year | all

  // Pagination
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await paymentApi.getAll();
      setAllPayments(res.data || []);
    } catch {
      setError("Không thể tải dữ liệu thanh toán. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Reset về page 1 khi filter thay đổi
  useEffect(() => {
    setPage(1);
  }, [search, dateFilter, pageSize]);

  // Filtered + searched list
  const filteredPayments = useMemo(() => {
    let list = [...allPayments];

    // Date filter
    if (dateFilter !== "all") {
      const now = dayjs();
      list = list.filter((p) => {
        const d = dayjs(p.createdAt);
        if (dateFilter === "today") return d.isSame(now, "day");
        if (dateFilter === "week") return d.isSame(now, "week");
        if (dateFilter === "month") return d.isSame(now, "month");
        if (dateFilter === "year") return d.isSame(now, "year");
        return true;
      });
    }

    // Search: tên bệnh nhân hoặc mã giao dịch
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.appointment?.patient?.fullName?.toLowerCase().includes(q) ||
          p.vnpTxnRef?.toLowerCase().includes(q),
      );
    }

    return list;
  }, [allPayments, search, dateFilter]);

  // Paginated slice
  const totalPages = Math.max(1, Math.ceil(filteredPayments.length / pageSize));
  const paginatedPayments = filteredPayments.slice(
    (page - 1) * pageSize,
    page * pageSize,
  );

  // Tổng doanh thu (theo filter hiện tại)
  const totalRevenue = filteredPayments
    .filter((p) => p.status.toLowerCase() === "success")
    .reduce((acc, p) => acc + p.amount, 0);

  return {
    payments: paginatedPayments,
    allPayments: filteredPayments,
    totalRevenue,
    loading,
    error,
    refresh: fetchData,

    // Filters
    search,
    setSearch,
    dateFilter,
    setDateFilter,

    // Pagination
    page,
    setPage,
    pageSize,
    setPageSize,
    totalPages,
    totalRecords: filteredPayments.length,
  };
}
