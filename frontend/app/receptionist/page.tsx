"use client";
import { useEffect, useState } from "react";
import { CalendarDays, Users, Clock, CheckCircle2, Stethoscope, ClipboardCheck } from "lucide-react";
import { appointmentApi } from "@/services/appointment.service";
import { patientApi } from "@/services/patient.service";
import { todayVN } from "@/lib/datetime";
import { Spin } from "antd";

export default function ReceptionistDashboard() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({
    appointmentsToday: 0,
    pendingAppointments: 0,
    confirmedAppointments: 0,
    waitingAppointments: 0,
    completedAppointments: 0,
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [appointments] = await Promise.all([
          appointmentApi.search({ date: todayVN() }),
        ]);

        const appts = appointments || [];
        const pendingAppointments = appts.filter(
          (a: { status: string }) => a.status === "pending",
        ).length;

        const confirmedAppointments = appts.filter(
          (a: { status: string }) => a.status === "confirmed",
        ).length;

        const waitingAppointments = appts.filter(
          (a: { status: string }) => a.status === "waiting",
        ).length;

        const completedAppointments = appts.filter(
          (a: { status: string }) => a.status === "completed",
        ).length;

        setData({
          appointmentsToday: appts.length,
          pendingAppointments,
          confirmedAppointments,
          waitingAppointments,
          completedAppointments,
        });
      } catch (error) {
        console.error("Failed to fetch receptionist stats", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const stats = [
    {
      label: "Lịch hẹn hôm nay",
      value: loading ? <Spin size="small" /> : data.appointmentsToday,
      icon: CalendarDays,
      color: "bg-rose-50 text-rose-600",
    },
    {
      label: "Chưa xác nhận",
      value: loading ? <Spin size="small" /> : data.pendingAppointments,
      icon: Clock,
      color: "bg-amber-50 text-amber-600",
    },
    {
      label: "Đã xác nhận",
      value: loading ? <Spin size="small" /> : data.confirmedAppointments,
      icon: CheckCircle2,
      color: "bg-green-50 text-green-600",
    },
    {
      label: "Chờ khám",
      value: loading ? <Spin size="small" /> : data.waitingAppointments,
      icon: Stethoscope,
      color: "bg-violet-50 text-violet-600",
    },
    {
      label: "Hoàn thành",
      value: loading ? <Spin size="small" /> : data.completedAppointments,
      icon: ClipboardCheck,
      color: "bg-emerald-50 text-emerald-600",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Tổng quan — Lễ tân
        </h1>
        <p className="text-slate-500 text-sm mt-1">
          Quản lý lịch hẹn và hồ sơ bệnh nhân
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {stats.map((s) => (
          <div
            key={s.label}
            className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex items-center gap-4"
          >
            <div
              className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${s.color}`}
            >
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
          href="/receptionist/appointments"
          className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm hover:shadow-md hover:border-rose-200 transition-all group"
        >
          <div className="flex items-center gap-3 mb-2">
            <CalendarDays className="w-5 h-5 text-rose-500" />
            <h2 className="font-semibold text-slate-800">Quản lý lịch hẹn</h2>
          </div>
          <p className="text-sm text-slate-500">
            Xem, xác nhận, hủy lịch hẹn và check-in bệnh nhân
          </p>
        </a>

        <a
          href="/receptionist/patients"
          className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm hover:shadow-md hover:border-rose-200 transition-all group"
        >
          <div className="flex items-center gap-3 mb-2">
            <Users className="w-5 h-5 text-rose-500" />
            <h2 className="font-semibold text-slate-800">Hồ sơ bệnh nhân</h2>
          </div>
          <p className="text-sm text-slate-500">
            Tra cứu và tạo mới hồ sơ bệnh nhân
          </p>
        </a>
      </div>
    </div>
  );
}
