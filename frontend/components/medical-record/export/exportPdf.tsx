import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Font,
  pdf,
} from "@react-pdf/renderer";
import { saveAs } from "file-saver";
import { MedicalRecordResponse, VitalSigns } from "@/types/medical-record";
import { formatDisplayDate } from "@/lib/datetime";
import dayjs from "dayjs";
import { textInfo } from "@/constants/text-info";

// Đăng ký font hỗ trợ tiếng Việt (tuỳ chọn, nếu dùng font chuẩn có thể lỗi font TV)
// Tạm thời dùng font mặc định, nếu có lỗi font cần registerFont file .ttf
Font.register({
  family: "Roboto",
  src: "https://cdnjs.cloudflare.com/ajax/libs/ink/3.1.10/fonts/Roboto/roboto-light-webfont.ttf",
});

const styles = StyleSheet.create({
  page: { padding: 30, fontFamily: "Roboto", fontSize: 12, lineHeight: 1.5 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderBottom: "1px solid #000",
    paddingBottom: 10,
    marginBottom: 20,
  },
  headerLeft: { flex: 1 },
  headerRight: { textAlign: "right" },
  title: {
    fontSize: 18,
    textAlign: "center",
    marginBottom: 20,
    fontWeight: "bold",
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "bold",
    marginTop: 15,
    marginBottom: 5,
    textDecoration: "underline",
  },
  row: { flexDirection: "row", marginBottom: 5 },
  label: { fontWeight: "bold", marginRight: 5 },
  subLabel: {
    fontWeight: "bold",
    fontSize: 12,
    color: "#0d0d0d",
    marginRight: 6,
  },
  value: { flex: 1 },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 40,
  },
  signature: { textAlign: "center", flex: 1 },
  table: {
    display: "flex",
    width: "auto",
    borderStyle: "solid",
    borderWidth: 1,
    borderRightWidth: 0,
    borderBottomWidth: 0,
    marginTop: 10,
  },
  tableRow: { margin: "auto", flexDirection: "row" },
  tableCol: {
    width: "20%",
    borderStyle: "solid",
    borderWidth: 1,
    borderLeftWidth: 0,
    borderTopWidth: 0,
  },
  tableCell: { margin: "auto", marginTop: 5, fontSize: 10, padding: 5 },
});

const PdfDocument = ({ record }: { record: MedicalRecordResponse }) => {
  const patient = record.appointment?.patient;
  const doctor = record.appointment?.timeSlot?.doctor;
  const vitals = record.vitalSigns as VitalSigns | undefined;

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={{ fontWeight: "bold", fontSize: 14 }}>
              {textInfo.name}
            </Text>
            <Text>Địa chỉ: {textInfo.address}</Text>
            <Text>Hotline: {textInfo.hotline}</Text>
          </View>
          <View style={styles.headerRight}>
            <Text style={{ fontWeight: "bold" }}>
              Mã BA: {record.recordCode}
            </Text>
          </View>
        </View>

        <Text style={styles.title}>BỆNH ÁN TAI MŨI HỌNG</Text>

        <View style={{ marginBottom: 15 }}>
          <View style={styles.row}>
            <Text>Họ tên:</Text>
            <Text style={styles.value}>{patient?.fullName || "___"}</Text>
            <Text>Năm sinh:</Text>
            <Text style={styles.value}>
              {patient?.dateOfBirth
                ? dayjs(patient.dateOfBirth).format("YYYY")
                : "___"}
            </Text>
          </View>
          <View style={styles.row}>
            <Text>Địa chỉ:</Text>
            <Text style={styles.value}>{patient?.address || "___"}</Text>
          </View>
        </View>

        {/* 1. Sinh hiệu */}
        <Text style={styles.sectionTitle}>1. SINH HIỆU</Text>
        <View style={styles.row}>
          <Text>Mạch: {vitals?.pulse || "____"} l/p - </Text>
          <Text>Nhiệt độ: {vitals?.temp || "____"} °C - </Text>
          <Text>Huyết áp: {vitals?.bloodPressure || "____"} mmHg</Text>
        </View>
        <View style={styles.row}>
          <Text>Cân nặng: {vitals?.weight || "____"} kg - </Text>
          <Text>Nhịp thở: {vitals?.respiratoryRate || "____"} l/p - </Text>
          <Text>SpO2: {vitals?.spo2 || "____"} %</Text>
        </View>

        {/* 2. Khám bệnh */}
        <Text style={styles.sectionTitle}>2. KHÁM BỆNH</Text>
        <Text style={{ marginBottom: 4 }}>
          <Text style={styles.subLabel}>Lý do khám:</Text>{" "}
          {record.chiefComplaint || "Không có"}
        </Text>
        <Text style={{ marginBottom: 4 }}>
          <Text style={styles.subLabel}>Quá trình bệnh lý:</Text>{" "}
          {record.diseaseProcess || "Không ghi nhận"}
        </Text>
        <Text style={{ marginBottom: 4 }}>
          <Text style={styles.subLabel}>Tiền sử bản thân:</Text>{" "}
          {record.medicalHistory || "Không ghi nhận"}
        </Text>
        <Text style={{ marginBottom: 4 }}>
          <Text style={styles.subLabel}>Tiền sử gia đình:</Text>{" "}
          {record.familyHistory || "Không ghi nhận"}
        </Text>

        {/* 3. Khám chuyên khoa */}
        <Text style={styles.sectionTitle}>
          3. KHÁM CHUYÊN KHOA TAI MŨI HỌNG
        </Text>
        <Text style={{ marginBottom: 4 }}>
          <Text style={styles.subLabel}>Khám Tai:</Text>{" "}
          {record.examEar || "Bình thường"}
        </Text>
        <Text style={{ marginBottom: 4 }}>
          <Text style={styles.subLabel}>Khám Mũi:</Text>{" "}
          {record.examNose || "Bình thường"}
        </Text>
        <Text style={{ marginBottom: 4 }}>
          <Text style={styles.subLabel}>Khám Họng:</Text>{" "}
          {record.examThroat || "Bình thường"}
        </Text>

        {/* 4. Cận lâm sàng */}
        <Text style={styles.sectionTitle}>4. KẾT QUẢ CẬN LÂM SÀNG</Text>
        <Text style={{ marginBottom: 4 }}>
          <Text style={styles.subLabel}>Thính lực:</Text>{" "}
          {record.hearingLevel || "____"}
        </Text>
        <Text style={{ marginBottom: 4 }}>
          <Text style={styles.subLabel}>Nhĩ lượng:</Text>{" "}
          {record.tympanometry || "____"}
        </Text>
        <Text style={{ marginBottom: 4 }}>
          <Text style={styles.subLabel}>Nội soi:</Text>{" "}
          {record.endoscopyResult || "____"}
        </Text>
        <Text style={{ marginBottom: 4 }}>
          <Text style={styles.subLabel}>Khác:</Text>{" "}
          {record.labResults || "____"}
        </Text>

        {/* 5. Chẩn đoán */}
        <Text style={styles.sectionTitle}>5. CHẨN ĐOÁN & ĐIỀU TRỊ</Text>
        <Text style={{ marginBottom: 4 }}>
          <Text style={styles.subLabel}>Chẩn đoán xác định:</Text>{" "}
          {record.diagnosis}{" "}
          {record.icd10Code ? `(Mã ICD10: ${record.icd10Code})` : ""}
        </Text>
        <Text style={{ marginBottom: 4 }}>
          <Text style={styles.subLabel}>Chẩn đoán phân biệt:</Text>{" "}
          {record.differentialDiagnosis || "Không ghi nhận"}
        </Text>
        <Text style={{ marginBottom: 4 }}>
          <Text style={styles.subLabel}>Phác đồ điều trị:</Text>{" "}
          {record.treatmentPlan || "Tuân thủ theo đơn thuốc"}
        </Text>
        <Text style={{ marginBottom: 4 }}>
          <Text style={styles.subLabel}>Tiên lượng:</Text>{" "}
          {record.prognosis || "Không ghi nhận"}
        </Text>
        <Text style={{ marginBottom: 4 }}>
          <Text style={styles.subLabel}>Lời dặn:</Text>{" "}
          {record.notes || "Không có"}
        </Text>

        {/* Footer */}
        <View style={styles.footer}>
          <View style={styles.signature} />
          <View style={styles.signature}>
            <Text>
              Ngày {dayjs().format("DD")} tháng {dayjs().format("MM")} năm{" "}
              {dayjs().format("YYYY")}
            </Text>
            <Text style={{ fontWeight: "bold", marginTop: 5 }}>
              Bác sĩ điều trị
            </Text>
            <Text style={{ marginTop: 40 }}>{doctor?.fullName || "___"}</Text>
          </View>
        </View>
      </Page>
    </Document>
  );
};

export const exportPdf = async (record: MedicalRecordResponse) => {
  const blob = await pdf(<PdfDocument record={record} />).toBlob();
  saveAs(blob, `benh-an-${record.recordCode}.pdf`);
};
