# Template In & Export Bệnh Án — ENT Booking System

_Cập nhật lần cuối: 2026-05-25_

> **Trạng thái:** Tính năng in/export đang trong lộ trình phát triển. Các schema và field mapping trong tài liệu này đã được xác minh khớp với codebase thực tế.

## Phạm vi
1. **Template in bệnh án** — React component chế độ in (CSS `@media print` + xuất PDF)
2. **Export PDF** — dùng `@react-pdf/renderer`
3. **Export Word (.docx)** — dùng thư viện `docx`
4. **Export Excel (.xlsx)** — dùng `SheetJS` (`xlsx`)

> Import bệnh án **KHÔNG** nằm trong scope task này.

---

## Tech Stack

- **Frontend:** Next.js (App Router), React, TypeScript, Tailwind CSS v4
- **In trình duyệt:** `react-to-print`
- **Xuất PDF:** `@react-pdf/renderer`
- **Xuất Word:** `docx` (npm)
- **Xuất Excel:** `xlsx` (SheetJS)
- **Styling:** Inline styles cho màu/animation, Tailwind chỉ cho layout

> ⚠️ Tailwind CSS v4 bị lỗi dynamic class purging — **KHÔNG dùng dynamic class Tailwind cho màu sắc, opacity, animation**. Dùng inline styles cho tất cả giá trị động.

---

## Packages cần cài thêm (frontend)

```bash
npm install react-to-print @react-pdf/renderer docx xlsx
npm install -D @types/react-to-print
```

---

## Prisma Schema liên quan

### MedicalRecord
```prisma
model MedicalRecord {
  id                    String             @id
  appointmentId         String             @unique
  patientId             String
  doctorId              String
  recordCode            String             @unique @db.VarChar(15)
  chiefComplaint        String             // Lý do khám chính
  diseaseProcess        String?            // Quá trình bệnh
  medicalHistory        String?            // Tiền sử bệnh
  familyHistory         String?            // Tiền sử gia đình
  examEar               String?            // Khám tai
  examNose              String?            // Khám mũi
  examThroat            String?            // Khám họng
  diagnosis             String             // Chẩn đoán
  differentialDiagnosis String?            // Chẩn đoán phân biệt
  icd10Code             String?            // Mã ICD-10
  hearingTestResult     String?            // Kết quả thính lực
  hearingLevel          String?            // Mức độ nghe
  tympanometry          String?            // Nhĩ lượng
  vaGrade               String?
  endoscopyResult       String?            // Nội soi
  labResults            String?            // Kết quả xét nghiệm
  treatmentPlan         String?            // Phác đồ điều trị
  prognosis             String?            // Tiên lượng
  notes                 String?            // Ghi chú
  vitalSigns            Json?              // Sinh hiệu: { temperature, pulse, bloodPressure, weight, height, spo2 }
  attachments           Json               // Tệp đính kèm
  isDispensed           Boolean
  dispensedAt           DateTime?
  createdAt             DateTime
  prescriptionItems     PrescriptionItem[]
}
```

### PrescriptionItem
```prisma
model PrescriptionItem {
  id              String
  medicalRecordId String
  medicineId      String
  quantity        Int                // Số lượng
  usageRoute      String?            // Đường dùng
  instruction     String?            // Hướng dẫn sử dụng
  medicine        Medicine
}
```

### Medicine
```prisma
model Medicine {
  id           String
  medicineCode String   @unique
  name         String               // Tên thuốc
  unit         String               // Đơn vị (viên, ml, ống...)
  usageRoute   String?              // Đường dùng mặc định
  description  String?
  category     Category?
}
```

### Relations cần include khi query
```ts
const medicalRecord = await prisma.medicalRecord.findUnique({
  where: { id },
  include: {
    prescriptionItems: {
      include: {
        medicine: {
          include: { category: true }
        }
      }
    },
    appointment: {
      include: {
        patient: true,
        timeSlot: {
          include: { doctor: true }
        }
      }
    }
  }
});
```

**Field names thực tế để render:**
| Dữ liệu | Field path |
|---|---|
| Mã bệnh án | `medicalRecord.recordCode` |
| Tên bệnh nhân | `medicalRecord.appointment.patient.fullName` |
| Ngày sinh | `medicalRecord.appointment.patient.dateOfBirth` |
| Giới tính | `medicalRecord.appointment.patient.gender` |
| Địa chỉ | `medicalRecord.appointment.patient.address` |
| SĐT | `medicalRecord.appointment.patient.phone` |
| Tên bác sĩ | `medicalRecord.appointment.timeSlot.doctor.fullName` |
| Danh xưng BS | `medicalRecord.appointment.timeSlot.doctor.title` |
| Ngày khám | `medicalRecord.appointment.timeSlot.startTime` |
| Sinh hiệu | `medicalRecord.vitalSigns` (JSON: temperature, pulse, bloodPressure, spo2, respiratoryRate...) *(Cân nặng đã bỏ khỏi sinh hiệu)* |
| Tên thuốc | `item.medicine.name` |
| Đơn vị thuốc | `item.medicine.unit` |
| Số lượng | `item.quantity` |
| Đường dùng | `item.usageRoute ?? item.medicine.usageRoute` |
| Hướng dẫn | `item.instruction` |

---

## Cấu trúc file cần tạo

Theo convention project: **kebab-case cho folder, camelCase/PascalCase cho file**.

```
frontend/
├── components/
│   └── medical-record/
│       ├── print/
│       │   ├── PrintLayout.tsx              # Bố cục chung: header logo, thông tin BN, footer
│       │   ├── MedicalRecordPrint.tsx       # Bệnh án đầy đủ (layout ảnh 1)
│       │   └── PrescriptionPrint.tsx        # Đơn thuốc dạng bảng (layout ảnh 2)
│       └── export/
│           ├── exportPdf.ts                 # Export PDF dùng @react-pdf/renderer
│           ├── exportWord.ts                # Export Word dùng docx
│           └── exportExcel.ts              # Export Excel dùng SheetJS
└── hooks/
    └── useMedicalRecordExport.ts            # Hook tổng hợp: print + export PDF/Word/Excel
```

---

## Layout Template — Tham khảo từ ảnh mẫu

### PrintLayout.tsx — Header chung (áp dụng cho cả 2 loại)
```
┌─────────────────────────────────────────────────────┐
│  [LOGO PHÒNG KHÁM]    TÊN PHÒNG KHÁM               │
│                       Địa chỉ                       │
│                       SĐT / Hotline      [BARCODE]  │
│─────────────────────────────────────────────────────│
│              TIÊU ĐỀ (BỆNH ÁN / ĐƠN THUỐC)        │
│─────────────────────────────────────────────────────│
│  Tên BN: ___________    Ngày sinh: ___  Giới tính: _│
│  Địa chỉ: __________    Điện thoại: ___             │
│  Bác sĩ: ___________    Ngày khám: ___              │
└─────────────────────────────────────────────────────┘
```

### MedicalRecordPrint.tsx — Bệnh án (theo layout ảnh 1)
```
SINH HIỆU
  Nhiệt độ | Mạch | Huyết áp | SpO2 | Nhịp thở | Tri giác | Da niêm mạc
  *(Đã loại bỏ Cân nặng khỏi sinh hiệu)*

MÔ TẢ
  Lý do khám:        [chiefComplaint]
  Quá trình bệnh:    [diseaseProcess]
  Tiền sử:           [medicalHistory]
  Tiền sử gia đình:  [familyHistory]

KHÁM CHUYÊN KHOA TAI MŨI HỌNG
  Tai:    [examEar]
  Mũi:    [examNose]
  Họng:   [examThroat]

KẾT QUẢ CẬN LÂM SÀNG
  Thính lực:  [hearingTestResult] — Mức độ: [hearingLevel]
  Nhĩ lượng:  [tympanometry]
  Nội soi:    [endoscopyResult]
  XN khác:    [labResults]

CHẨN ĐOÁN
  Chẩn đoán xác định:  [diagnosis]  (ICD-10: [icd10Code])
  Chẩn đoán phân biệt: [differentialDiagnosis]

PHÁC ĐỒ ĐIỀU TRỊ
  [treatmentPlan]

TIÊN LƯỢNG & GHI CHÚ
  [prognosis] / [notes]

                              Bác sĩ điều trị
                         [doctor.title] [doctor.fullName]
                              (Ký và ghi rõ họ tên)
```

### PrescriptionPrint.tsx — Đơn thuốc (theo layout ảnh 2)

Dùng bảng với 5 cột:

| STT | Tên thuốc | Đơn vị | Số lượng | Đường dùng / Hướng dẫn |
|---|---|---|---|---|
| 1 | item.medicine.name | item.medicine.unit | item.quantity | item.usageRoute + item.instruction |

---

## useMedicalRecordExport.ts — Hook tổng hợp

```ts
export function useMedicalRecordExport(medicalRecord: MedicalRecordDetail) {
  const printRef = useRef<HTMLDivElement>(null);

  const handlePrint = useReactToPrint({ content: () => printRef.current });
  const handleExportPdf = () => exportPdf(medicalRecord);
  const handleExportWord = () => exportWord(medicalRecord);
  const handleExportExcel = () => exportExcel(medicalRecord);

  return { printRef, handlePrint, handleExportPdf, handleExportWord, handleExportExcel };
}
```

---

## UI Nút Export

Thêm nhóm nút này vào trang chi tiết bệnh án (`/admin/medical-records/[id]`):

```
[🖨 In bệnh án]  [📄 Xuất PDF]  [📝 Xuất Word]  [📊 Xuất Excel]
```

- **In bệnh án** → `handlePrint()` — mở dialog in trình duyệt, ẩn toàn bộ UI sidebar/header qua CSS `@media print`
- **Xuất PDF** → `handleExportPdf()` — download file `benh-an-[recordCode].pdf`
- **Xuất Word** → `handleExportWord()` — download file `benh-an-[recordCode].docx`
- **Xuất Excel** → `handleExportExcel()` — download file `don-thuoc-[recordCode].xlsx` (chỉ phần đơn thuốc)

---

## CSS Print — ẩn UI không cần thiết khi in

```css
@media print {
  /* Ẩn sidebar, header, nút bấm */
  .sidebar, .navbar, .export-buttons, .no-print {
    display: none !important;
  }

  /* Reset background */
  body {
    background: white !important;
  }

  /* Tránh cắt ngang giữa section */
  .print-section {
    page-break-inside: avoid;
  }
}
```

---

## Constraints bắt buộc

- Tất cả màu sắc trong print component dùng **inline styles**, không dùng Tailwind dynamic class
- Tailwind chỉ dùng cho layout tĩnh (flex, grid, gap, padding cố định)
- Tên file download theo pattern: `benh-an-[recordCode].pdf`, `don-thuoc-[recordCode].xlsx`
- Field nullable phải có fallback: `field ?? "Không có"`
- `vitalSigns` là JSON — parse trước khi render: `const vitals = medicalRecord.vitalSigns as VitalSigns`
- Format ngày dùng Dayjs với timezone `Asia/Ho_Chi_Minh`, pattern `DD/MM/YYYY`
- Excel chỉ export phần **đơn thuốc** (`prescriptionItems`), không export toàn bộ bệnh án
