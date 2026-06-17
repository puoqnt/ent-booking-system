import { useRef } from "react";
import { useReactToPrint } from "react-to-print";
import { MedicalRecordResponse } from "@/types/medical-record";
import { exportPdf } from "../components/medical-record/export/exportPdf";
import { exportWord } from "../components/medical-record/export/exportWord";
import { exportExcel } from "../components/medical-record/export/exportExcel";

export function useMedicalRecordExport(medicalRecord: MedicalRecordResponse | null) {
  const printRef = useRef<HTMLDivElement>(null);

  const handlePrint = useReactToPrint({
    contentRef: printRef, 
    documentTitle: medicalRecord ? `Benh-an-${medicalRecord.recordCode}` : "Benh-an",
  });

  const handleExportPdf = () => {
    if (medicalRecord) exportPdf(medicalRecord);
  };

  const handleExportWord = () => {
    if (medicalRecord) exportWord(medicalRecord);
  };

  const handleExportExcel = () => {
    if (medicalRecord) exportExcel(medicalRecord);
  };

  return { printRef, handlePrint, handleExportPdf, handleExportWord, handleExportExcel };
}
