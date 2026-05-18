// ─── Types cho Reports module ─────────────────────────────────────────────────

// Revenue
export interface RevenueChartPoint {
  label: string;
  amount: number;
}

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

export interface RevenueReportResult {
  totalRevenue: number;
  totalTransactions: number;
  chartData: RevenueChartPoint[];
  transactions: RevenueTransaction[];
}

// Patient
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

// Medicine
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
  status: "critical" | "warning";
}

export interface MedicineReportResult {
  topMedicines: TopMedicineItem[];
  lowStockMedicines: LowStockMedicineItem[];
}
