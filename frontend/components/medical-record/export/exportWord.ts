import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  BorderStyle,
  WidthType,
  AlignmentType,
  HeadingLevel,
} from "docx";
import { saveAs } from "file-saver";
import { MedicalRecordResponse, VitalSigns } from "@/types/medical-record";
import { formatDisplayDate } from "@/lib/datetime";
import dayjs from "dayjs";
import { textInfo } from "@/constants/text-info";

export const exportWord = async (record: MedicalRecordResponse) => {
  const patient = record.appointment?.patient;
  const doctor = record.appointment?.timeSlot?.doctor;
  const timeSlot = record.appointment?.timeSlot;
  const vitals = record.vitalSigns as VitalSigns | undefined;
  const age = patient?.dateOfBirth
    ? dayjs().diff(dayjs(patient.dateOfBirth), "year")
    : "___";

  const doc = new Document({
    sections: [
      {
        properties: {},
        children: [
          // Header
          new Paragraph({
            children: [
              new TextRun({
                text: textInfo.name,
                bold: true,
                size: 28,
              }),
            ],
            alignment: AlignmentType.CENTER,
          }),
          new Paragraph({
            children: [
              new TextRun({ text: `Địa chỉ: ${textInfo.address}`, size: 22 }),
            ],
            alignment: AlignmentType.CENTER,
          }),
          new Paragraph({
            children: [
              new TextRun({ text: `Hotline: ${textInfo.hotline}`, size: 22 }),
            ],
            alignment: AlignmentType.CENTER,
            spacing: { after: 400 },
          }),

          // Tiêu đề
          new Paragraph({
            children: [
              new TextRun({
                text: "BỆNH ÁN TAI MŨI HỌNG",
                bold: true,
                size: 32,
              }),
            ],
            alignment: AlignmentType.CENTER,
            spacing: { after: 400 },
          }),

          // Thông tin hành chính
          new Paragraph({
            children: [
              new TextRun({ text: `Bệnh nhân: `, bold: true }),
              new TextRun({
                text: `${patient?.fullName || "_________________"} \t`,
              }),
              new TextRun({ text: `Năm sinh: `, bold: true }),
              new TextRun({
                text: `${patient?.dateOfBirth ? dayjs(patient.dateOfBirth).format("YYYY") : "____"} (${age} tuổi) \t`,
              }),
              new TextRun({ text: `Giới tính: `, bold: true }),
              new TextRun({
                text:
                  patient?.gender === "male"
                    ? "Nam"
                    : patient?.gender === "female"
                      ? "Nữ"
                      : "Khác",
              }),
            ],
            spacing: { after: 200 },
          }),
          new Paragraph({
            children: [
              new TextRun({ text: `Địa chỉ: `, bold: true }),
              new TextRun({
                text: `${patient?.address || "_________________________________"} \t`,
              }),
              new TextRun({ text: `SĐT: `, bold: true }),
              new TextRun({ text: patient?.phone || "_____________" }),
            ],
            spacing: { after: 200 },
          }),
          new Paragraph({
            children: [
              new TextRun({ text: `Mã bệnh án: `, bold: true }),
              new TextRun({ text: `${record.recordCode} \t` }),
              new TextRun({ text: `Ngày khám: `, bold: true }),
              new TextRun({
                text: timeSlot?.slotDate
                  ? formatDisplayDate(timeSlot.slotDate)
                  : formatDisplayDate(record.createdAt),
              }),
            ],
            spacing: { after: 400 },
          }),

          // 1. Sinh hiệu
          new Paragraph({
            text: "1. SINH HIỆU",
            heading: HeadingLevel.HEADING_3,
          }),
          new Paragraph({
            children: [
              new TextRun({ text: `Mạch: ${vitals?.pulse || "____"} l/p \t` }),
              new TextRun({
                text: `Nhiệt độ: ${vitals?.temp || "____"} °C \t`,
              }),
              new TextRun({
                text: `Huyết áp: ${vitals?.bloodPressure || "____"} mmHg \t`,
              }),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: `Cân nặng: ${vitals?.weight || "____"} kg \t`,
              }),
              new TextRun({
                text: `Nhịp thở: ${vitals?.respiratoryRate || "____"} l/p \t`,
              }),
              new TextRun({ text: `SpO2: ${vitals?.spo2 || "____"} %` }),
            ],
            spacing: { after: 400 },
          }),

          // 2. Khám bệnh
          new Paragraph({
            text: "2. KHÁM BỆNH",
            heading: HeadingLevel.HEADING_3,
          }),
          new Paragraph({
            children: [
              new TextRun({ text: "Lý do khám: ", bold: true }),
              new TextRun({ text: record.chiefComplaint || "Không có" }),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun({ text: "Quá trình bệnh lý: ", bold: true }),
              new TextRun({ text: record.diseaseProcess || "Không ghi nhận" }),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun({ text: "Tiền sử bản thân: ", bold: true }),
              new TextRun({ text: record.medicalHistory || "Không ghi nhận" }),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun({ text: "Tiền sử gia đình: ", bold: true }),
              new TextRun({ text: record.familyHistory || "Không ghi nhận" }),
            ],
            spacing: { after: 400 },
          }),

          // 3. Khám chuyên khoa
          new Paragraph({
            text: "3. KHÁM CHUYÊN KHOA TAI MŨI HỌNG",
            heading: HeadingLevel.HEADING_3,
          }),
          new Paragraph({
            children: [
              new TextRun({ text: "Khám Tai: ", bold: true }),
              new TextRun({ text: record.examEar || "Bình thường" }),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun({ text: "Khám Mũi: ", bold: true }),
              new TextRun({ text: record.examNose || "Bình thường" }),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun({ text: "Khám Họng: ", bold: true }),
              new TextRun({ text: record.examThroat || "Bình thường" }),
            ],
            spacing: { after: 400 },
          }),

          // 4. Cận lâm sàng
          new Paragraph({
            text: "4. KẾT QUẢ CẬN LÂM SÀNG",
            heading: HeadingLevel.HEADING_3,
          }),
          new Paragraph({
            children: [
              new TextRun({ text: "Thính lực: ", bold: true }),
              new TextRun({ text: record.hearingLevel || "____" }),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun({ text: "Nhĩ lượng: ", bold: true }),
              new TextRun({ text: record.tympanometry || "____" }),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun({ text: "Nội soi: ", bold: true }),
              new TextRun({ text: record.endoscopyResult || "____" }),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun({ text: "Khác: ", bold: true }),
              new TextRun({ text: record.labResults || "____" }),
            ],
            spacing: { after: 400 },
          }),

          // 5. Chẩn đoán
          new Paragraph({
            text: "5. CHẨN ĐOÁN & ĐIỀU TRỊ",
            heading: HeadingLevel.HEADING_3,
          }),
          new Paragraph({
            children: [
              new TextRun({ text: "Chẩn đoán xác định: ", bold: true }),
              new TextRun({
                text: `${record.diagnosis} ${record.icd10Code ? `(Mã ICD10: ${record.icd10Code})` : ""}`,
              }),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun({ text: "Chẩn đoán phân biệt: ", bold: true }),
              new TextRun({
                text: record.differentialDiagnosis || "Không ghi nhận",
              }),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun({ text: "Phác đồ điều trị: ", bold: true }),
              new TextRun({
                text: record.treatmentPlan || "Tuân thủ theo đơn thuốc",
              }),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun({ text: "Tiên lượng: ", bold: true }),
              new TextRun({ text: record.prognosis || "Không ghi nhận" }),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun({ text: "Lời dặn: ", bold: true }),
              new TextRun({ text: record.notes || "Không có" }),
            ],
            spacing: { after: 400 },
          }),

          // Chữ ký
          new Paragraph({
            children: [
              new TextRun({
                text: `Ngày ${dayjs().format("DD")} tháng ${dayjs().format("MM")} năm ${dayjs().format("YYYY")}`,
                italics: true,
              }),
            ],
            alignment: AlignmentType.RIGHT,
          }),
          new Paragraph({
            children: [new TextRun({ text: "Bác sĩ điều trị", bold: true })],
            alignment: AlignmentType.RIGHT,
            spacing: { after: 800 },
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: doctor
                  ? `${doctor.title || "BS."} ${doctor.fullName}`
                  : "",
                bold: true,
              }),
            ],
            alignment: AlignmentType.RIGHT,
          }),
        ],
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  saveAs(blob, `benh-an-${record.recordCode}.docx`);
};
