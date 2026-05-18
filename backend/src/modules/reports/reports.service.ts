import { prisma } from "../../config/config.database";

export type Granularity = "day" | "week" | "month" | "year";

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
      return d.toISOString().split("T")[0]; // YYYY-MM-DD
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

// ─── Revenue Report

export interface RevenueTransaction {
  id: string;
  createdAt: string;
  amount: number;
  vnpTxnRef: string;
  vnpBankCode: string | null;
  patientName: string;
  patientPhone: string;
  doctorName: string;
}

export interface RevenueChartPoint {
  label: string;
  amount: number;
}

export interface RevenueReportResult {
  totalRevenue: number;
  totalTransactions: number;
  chartData: RevenueChartPoint[];
  transactions: RevenueTransaction[];
}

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
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  // Build chart data — group by granularity
  const chartMap = new Map<string, number>();
  for (const p of payments) {
    const label = getGroupLabel(p.createdAt, granularity);
    chartMap.set(label, (chartMap.get(label) ?? 0) + p.amount);
  }
  const chartData: RevenueChartPoint[] = Array.from(chartMap.entries())
    .map(([label, amount]) => ({ label, amount }))
    .reverse();

  const transactions: RevenueTransaction[] = payments.map((p) => ({
    id: p.id,
    createdAt: p.createdAt.toISOString(),
    amount: p.amount,
    vnpTxnRef: p.vnpTxnRef ?? "",
    vnpBankCode: p.vnpBankCode,
    patientName: p.appointment?.patient?.fullName ?? "N/A",
    patientPhone: p.appointment?.patient?.phone ?? "N/A",
    doctorName: p.appointment?.timeSlot?.doctor?.fullName ?? "N/A",
  }));

  return {
    totalRevenue: payments.reduce((s, p) => s + p.amount, 0),
    totalTransactions: payments.length,
    chartData,
    transactions,
  };
};

// ─── Patient Report

export interface PatientRankItem {
  patientId: string;
  patientCode: string;
  fullName: string;
  phone: string;
  gender: string | null;
  totalBookings: number;
  lastVisit: string;
  totalSpent: number;
}

export interface PatientReportResult {
  totalPatients: number;
  newPatients: number;
  returningPatients: number;
  ranking: PatientRankItem[];
}

export const getPatientReport = async (
  from: Date,
  to: Date,
): Promise<PatientReportResult> => {
  // Lấy tất cả appointments trong kỳ (với payment)
  const appointments = await prisma.appointment.findMany({
    where: {
      createdAt: { gte: from, lte: to },
    },
    include: {
      patient: true,
      payment: true,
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
        return sum + (b.payment?.amount ?? 0);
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

export interface TopMedicineItem {
  medicineId: string;
  medicineCode: string;
  name: string;
  unit: string;
  categoryName: string;
  totalQuantityPrescribed: number;
  totalPrescriptions: number;
}

export interface LowStockMedicineItem {
  medicineId: string;
  medicineCode: string;
  name: string;
  unit: string;
  categoryName: string;
  currentStock: number;
  status: "critical" | "warning"; // critical: <= 10, warning: <= 30
}

export interface MedicineReportResult {
  topMedicines: TopMedicineItem[];
  lowStockMedicines: LowStockMedicineItem[];
}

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
