import { prisma } from "../../config/config.database";
import type {
  Granularity,
  RevenueTransaction,
  RevenueChartPoint,
  TopServiceItem,
  RevenueReportResult,
  PatientRankItem,
  PatientReportResult,
  TopMedicineItem,
  LowStockMedicineItem,
  MedicineReportResult,
} from "./reports.dto";

export type {
  Granularity,
  RevenueTransaction,
  RevenueChartPoint,
  TopServiceItem,
  RevenueReportResult,
  PatientRankItem,
  PatientReportResult,
  TopMedicineItem,
  LowStockMedicineItem,
  MedicineReportResult,
};

// ─── Helpers

function pad(n: number) {
  return String(n).padStart(2, "0");
}

/**
 * Trả về nhãn nhóm dựa trên granularity (cho chart label)
 */
function getGroupLabel(date: Date, granularity: Granularity): string {
  // Add 7 hours to align UTC with Vietnam timezone for grouping
  const d = new Date(date.getTime() + 7 * 60 * 60 * 1000);
  switch (granularity) {
    case "day":
      return `${pad(d.getUTCDate())}/${pad(d.getUTCMonth() + 1)}/${d.getUTCFullYear()}`;
    case "week": {
      const day = d.getUTCDay();
      const diff = d.getUTCDate() - day + (day === 0 ? -6 : 1);
      const monday = new Date(d);
      monday.setUTCDate(diff);
      return `Tuần ${pad(monday.getUTCDate())}/${pad(monday.getUTCMonth() + 1)}`;
    }
    case "month":
      return `${pad(d.getUTCMonth() + 1)}/${d.getUTCFullYear()}`;
    case "year":
      return `${d.getUTCFullYear()}`;
  }
}

/**
 * Tạo danh sách các nhãn thời gian liên tục từ from đến to theo granularity
 */
function generateLabels(from: Date, to: Date, granularity: Granularity): string[] {
  const labels: string[] = [];
  const current = new Date(from.getTime() + 7 * 60 * 60 * 1000);
  const end = to.getTime() + 7 * 60 * 60 * 1000;

  let safetyCount = 0;
  const maxIterations = 1000;

  while (current.getTime() <= end && safetyCount < maxIterations) {
    safetyCount++;
    const originalDate = new Date(current.getTime() - 7 * 60 * 60 * 1000);
    const label = getGroupLabel(originalDate, granularity);
    if (!labels.includes(label)) {
      labels.push(label);
    }

    if (granularity === "day") {
      current.setUTCDate(current.getUTCDate() + 1);
    } else if (granularity === "week") {
      current.setUTCDate(current.getUTCDate() + 7);
    } else if (granularity === "month") {
      current.setUTCMonth(current.getUTCMonth() + 1);
    } else if (granularity === "year") {
      current.setUTCFullYear(current.getUTCFullYear() + 1);
    } else {
      break;
    }
  }

  return labels;
}

// ─── Revenue Report



export const getRevenueReport = async (
  from: Date,
  to: Date,
  granularity: Granularity,
): Promise<RevenueReportResult> => {
  const payments = await prisma.payment.findMany({
    where: {
      status: "success",
      createdAt: { gte: from, lte: to },
    },
    include: {
      appointment: {
        include: {
          patient: true,
          timeSlot: { include: { doctor: true } },
          medicalRecord: {
            include: {
              prescriptionItems: true,
              services: {
                include: {
                  service: true,
                },
              },
            },
          },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const getTransactionBreakdown = (p: typeof payments[0]) => {
    const bookingAmount = p.amount;
    let servicesAmount = 0;
    let medicinesAmount = 0;
    const record = p.appointment?.medicalRecord;
    if (record && record.isDispensed) {
      servicesAmount = record.services.reduce((sum, s) => sum + s.price, 0);
      medicinesAmount = record.prescriptionItems.reduce(
        (sum, item) => sum + item.quantity * item.price,
        0,
      );
    }
    return {
      bookingAmount,
      servicesAmount,
      medicinesAmount,
      totalAmount: bookingAmount + servicesAmount + medicinesAmount,
    };
  };

  let totalBookingRevenue = 0;
  let totalServicesRevenue = 0;
  let totalMedicinesRevenue = 0;
  const serviceCountMap = new Map<
    string,
    { serviceCode: string; name: string; count: number; totalRev: number }
  >();

  // Build chart data — group by granularity
  const allLabels = generateLabels(from, to, granularity);
  const chartMap = new Map<string, number>();
  for (const label of allLabels) {
    chartMap.set(label, 0);
  }

  for (const p of payments) {
    const label = getGroupLabel(p.createdAt, granularity);
    const { bookingAmount, servicesAmount, medicinesAmount, totalAmount } =
      getTransactionBreakdown(p);
    
    if (chartMap.has(label)) {
      chartMap.set(label, (chartMap.get(label) ?? 0) + totalAmount);
    } else {
      chartMap.set(label, totalAmount);
    }

    totalBookingRevenue += bookingAmount;
    totalServicesRevenue += servicesAmount;
    totalMedicinesRevenue += medicinesAmount;

    const record = p.appointment?.medicalRecord;
    if (record && record.isDispensed) {
      for (const s of record.services) {
        const serviceId = s.serviceId;
        const serviceCode = s.service?.serviceCode || "—";
        const name = s.service?.name || "—";
        const existing = serviceCountMap.get(serviceId);
        if (existing) {
          existing.count += 1;
          existing.totalRev += s.price;
        } else {
          serviceCountMap.set(serviceId, {
            serviceCode,
            name,
            count: 1,
            totalRev: s.price,
          });
        }
      }
    }
  }

  const chartData: RevenueChartPoint[] = Array.from(chartMap.entries())
    .map(([label, amount]) => ({ label, amount }));

  const transactions: RevenueTransaction[] = payments.map((p) => {
    const { bookingAmount, servicesAmount, medicinesAmount, totalAmount } =
      getTransactionBreakdown(p);
    return {
      id: p.id,
      createdAt: p.createdAt.toISOString(),
      amount: totalAmount,
      bookingAmount,
      servicesAmount,
      medicinesAmount,
      vnpTxnRef: p.vnpTxnRef ?? "",
      vnpBankCode: p.vnpBankCode,
      patientName: p.appointment?.patient?.fullName ?? "N/A",
      patientPhone: p.appointment?.patient?.phone ?? "N/A",
      doctorName: p.appointment?.timeSlot?.doctor?.fullName ?? "N/A",
    };
  });

  const topServices: TopServiceItem[] = Array.from(serviceCountMap.entries())
    .map(([serviceId, value]) => ({
      serviceId,
      serviceCode: value.serviceCode,
      name: value.name,
      totalCount: value.count,
      totalRevenue: value.totalRev,
    }))
    .sort((a, b) => b.totalCount - a.totalCount);

  return {
    totalRevenue: totalBookingRevenue + totalServicesRevenue + totalMedicinesRevenue,
    totalTransactions: payments.length,
    totalBookingRevenue,
    totalServicesRevenue,
    totalMedicinesRevenue,
    chartData,
    transactions,
    topServices,
  };
};

// ─── Patient Report



export const getPatientReport = async (
  from: Date,
  to: Date,
): Promise<PatientReportResult> => {
  // Lấy tất cả appointments trong kỳ (với payment và medicalRecord)
  const appointments = await prisma.appointment.findMany({
    where: {
      createdAt: { gte: from, lte: to },
    },
    include: {
      patient: true,
      payment: true,
      medicalRecord: {
        include: {
          prescriptionItems: true,
          services: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  // Group by patient
  const patientMap = new Map<
    string,
    {
      patient: (typeof appointments)[0]["patient"];
      bookings: typeof appointments;
    }
  >();

  for (const apt of appointments) {
    if (!apt.patient) continue;
    const existing = patientMap.get(apt.patientId);
    if (existing) {
      existing.bookings.push(apt);
    } else {
      patientMap.set(apt.patientId, {
        patient: apt.patient,
        bookings: [apt],
      });
    }
  }

  // Count new vs returning using a single grouped query
  const patientIds = Array.from(patientMap.keys());

  const firstAppointments = await prisma.appointment.groupBy({
    by: ["patientId"],
    where: { patientId: { in: patientIds } },
    _min: { createdAt: true },
  });

  const firstApptDates = new Map<string, Date>();
  for (const f of firstAppointments) {
    if (f._min.createdAt) {
      firstApptDates.set(f.patientId, f._min.createdAt);
    }
  }

  let newCount = 0;
  let returningCount = 0;

  for (const pid of patientIds) {
    const firstDate = firstApptDates.get(pid);
    if (firstDate && firstDate >= from) {
      newCount++;
    } else {
      returningCount++;
    }
  }

  // Build ranking sorted by bookings desc
  const ranking: PatientRankItem[] = Array.from(patientMap.values())
    .map(({ patient, bookings }) => {
      const lastVisit = bookings.reduce((latest, b) => {
        return b.createdAt > latest ? b.createdAt : latest;
      }, bookings[0].createdAt);

      const totalSpent = bookings.reduce((sum, b) => {
        let spent = b.payment?.status === "success" ? (b.payment.amount ?? 0) : 0;
        const record = b.medicalRecord;
        if (record && record.isDispensed) {
          const servicesTotal = record.services.reduce((s, sItem) => s + sItem.price, 0);
          const medicinesTotal = record.prescriptionItems.reduce(
            (s, item) => s + item.quantity * item.price,
            0,
          );
          spent += servicesTotal + medicinesTotal;
        }
        return sum + spent;
      }, 0);

      return {
        patientId: patient.id,
        patientCode: patient.patientCode,
        fullName: patient.fullName,
        phone: patient.phone,
        gender: patient.gender,
        totalBookings: bookings.length,
        lastVisit: lastVisit.toISOString(),
        totalSpent,
      };
    })
    .sort((a, b) => b.totalBookings - a.totalBookings);

  return {
    totalPatients: patientMap.size,
    newPatients: newCount,
    returningPatients: returningCount,
    ranking,
  };
};

// ─── Medicine Report



export const getMedicineReport = async (
  from: Date,
  to: Date,
): Promise<MedicineReportResult> => {
  // Top medicines — kê trong kỳ
  const prescriptionItems = await prisma.prescriptionItem.findMany({
    where: {
      medicalRecord: {
        createdAt: { gte: from, lte: to },
      },
    },
    include: {
      medicine: { include: { category: true } },
    },
  });

  // Group by medicine
  const medicineMap = new Map<
    string,
    {
      medicine: (typeof prescriptionItems)[0]["medicine"];
      totalQty: number;
      count: number;
    }
  >();

  for (const item of prescriptionItems) {
    const existing = medicineMap.get(item.medicineId);
    if (existing) {
      existing.totalQty += item.quantity;
      existing.count += 1;
    } else {
      medicineMap.set(item.medicineId, {
        medicine: item.medicine,
        totalQty: item.quantity,
        count: 1,
      });
    }
  }

  const topMedicines: TopMedicineItem[] = Array.from(medicineMap.values())
    .map(({ medicine, totalQty, count }) => ({
      medicineId: medicine.id,
      medicineCode: medicine.medicineCode,
      name: medicine.name,
      unit: medicine.unit,
      categoryName: medicine.category?.name ?? "Không phân loại",
      totalQuantityPrescribed: totalQty,
      totalPrescriptions: count,
    }))
    .sort((a, b) => b.totalQuantityPrescribed - a.totalQuantityPrescribed)
    .slice(0, 20); // Top 20

  // Low stock — real-time (no date filter)
  const LOW_STOCK_THRESHOLD = 30;
  const CRITICAL_THRESHOLD = 10;

  const lowStockMeds = await prisma.medicine.findMany({
    where: { quantity: { lte: LOW_STOCK_THRESHOLD } },
    include: { category: true },
    orderBy: { quantity: "asc" },
  });

  const lowStockMedicines: LowStockMedicineItem[] = lowStockMeds.map((m) => ({
    medicineId: m.id,
    medicineCode: m.medicineCode,
    name: m.name,
    unit: m.unit,
    categoryName: m.category?.name ?? "Không phân loại",
    currentStock: m.quantity,
    status: m.quantity <= CRITICAL_THRESHOLD ? "critical" : "warning",
  }));

  return { topMedicines, lowStockMedicines };
};
