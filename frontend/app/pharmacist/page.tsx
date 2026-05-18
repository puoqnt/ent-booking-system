"use client";
import { useEffect, useState } from "react";
import { FileText, Package, CheckCircle2, AlertCircle } from "lucide-react";
import { medicalRecordApi } from "@/services/medical-record.service";
import { medicineService } from "@/services/medicine.service";
import { todayVN } from "@/lib/datetime";
import { Spin } from "antd";

export default function PharmacistDashboard() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({
    waitingPrescriptions: 0,
    dispensedToday: 0,
    lowStock: 0,
    totalMedicines: 0,
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [waitingRes, dispensedRes, medicinesRes] = await Promise.all([
          medicalRecordApi.findAll({ isDispensed: false, date: todayVN() }),
          medicalRecordApi.findAll({ isDispensed: true, date: todayVN() }),
          medicineService.getAll(),
        ]);

        const meds = medicinesRes.success ? medicinesRes.data : [];
        const lowStock = meds.filter((m: { quantity: number }) => m.quantity < 30).length;

        setData({
          waitingPrescriptions: (waitingRes || []).length,
          dispensedToday: (dispensedRes || []).length,
          lowStock,
          totalMedicines: meds.length,
        });
      } catch (error) {
        console.error("Failed to fetch pharmacist stats", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const stats = [
    {
      label: "Đơn thuốc chờ cấp hôm nay",
      value: loading ? <Spin size="small" /> : data.waitingPrescriptions,
      icon: FileText,
      color: "bg-orange-50 text-orange-600",
    },
    {
      label: "Đã cấp hôm nay",
      value: loading ? <Spin size="small" /> : data.dispensedToday,
      icon: CheckCircle2,
      color: "bg-green-50 text-green-600",
    },
    {
      label: "Thuốc sắp hết",
      value: loading ? <Spin size="small" /> : data.lowStock,
      icon: AlertCircle,
      color: "bg-red-50 text-red-600",
    },
    {
      label: "Tổng mặt hàng",
      value: loading ? <Spin size="small" /> : data.totalMedicines,
      icon: Package,
      color: "bg-emerald-50 text-emerald-600",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Tổng quan — Dược sĩ
        </h1>
        <p className="text-slate-500 text-sm mt-1">
          Quản lý đơn thuốc và kho dược phẩm
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <div
            key={s.label}
            className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex items-center gap-4"
          >
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${s.color}`}>
              <s.icon className="w-5 h-5" />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-800">{s.value}</div>
              <p className="text-xs text-slate-500 mt-0.5">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <a
          href="/pharmacist/prescriptions"
          className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm hover:shadow-md hover:border-emerald-200 transition-all group"
        >
          <div className="flex items-center gap-3 mb-2">
            <FileText className="w-5 h-5 text-emerald-600" />
            <h2 className="font-semibold text-slate-800">Đơn thuốc chờ cấp</h2>
          </div>
          <p className="text-sm text-slate-500">
            Xem danh sách bệnh án có đơn thuốc, xác nhận cấp phát
          </p>
        </a>

        <a
          href="/pharmacist/inventory"
          className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm hover:shadow-md hover:border-emerald-200 transition-all group"
        >
          <div className="flex items-center gap-3 mb-2">
            <Package className="w-5 h-5 text-emerald-600" />
            <h2 className="font-semibold text-slate-800">Kho thuốc</h2>
          </div>
          <p className="text-sm text-slate-500">
            Xem tồn kho, cập nhật số lượng nhập kho
          </p>
        </a>
      </div>
    </div>
  );
}
