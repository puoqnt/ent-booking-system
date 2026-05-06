import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import { MedicalRecordResponse } from "@/types/medical-record";

export const exportExcel = (record: MedicalRecordResponse) => {
  const items = record.prescriptionItems || [];

  const data = items.map((item, index) => ({
    "STT": index + 1,
    "Tên thuốc": item.medicine?.name || "",
    "Đơn vị": item.medicine?.unit || "",
    "Số lượng": item.quantity,
    "Đường dùng": item.usageRoute || item.medicine?.usageRoute || "",
    "Hướng dẫn": item.instruction || "",
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);

  // Set column widths
  worksheet["!cols"] = [
    { wch: 5 },  // STT
    { wch: 30 }, // Tên thuốc
    { wch: 10 }, // Đơn vị
    { wch: 10 }, // Số lượng
    { wch: 15 }, // Đường dùng
    { wch: 40 }, // Hướng dẫn
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Don_Thuoc");

  const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
  const blob = new Blob([excelBuffer], { type: "application/octet-stream" });
  saveAs(blob, `don-thuoc-${record.recordCode}.xlsx`);
};
