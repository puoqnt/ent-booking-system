import React from "react";
import { MedicalRecordResponse } from "@/types/medical-record";
import { PrintLayout } from "./PrintLayout";

interface Props {
  record: MedicalRecordResponse;
}

export const InvoicePrint = React.forwardRef<HTMLDivElement, Props>(
  ({ record }, ref) => {
    const services = record.services || [];
    const items = record.prescriptionItems || [];

    const medicinesTotal = items.reduce(
      (sum, item) =>
        sum + item.quantity * (item.price || item.medicine?.price || 0),
      0,
    );

    const servicesTotal = services.reduce((sum, s) => sum + s.price, 0);
    const totalAmount = medicinesTotal + servicesTotal;

    return (
      <div ref={ref}>
        <PrintLayout 
          title="HÓA ĐƠN THANH TOÁN" 
          record={record}
          footerRole="Người thu tiền"
          showDoctorName={false}
        >
          <div style={{ fontSize: "15px", lineHeight: "1.6" }}>
            <p style={{ margin: "0 0 15px 0" }}>
              <strong>Chẩn đoán:</strong> {record.diagnosis}
              {record.icd10Code ? ` (Mã ICD10: ${record.icd10Code})` : ""}
            </p>

            {/* Services Table */}
            {services.length > 0 && (
              <div style={{ marginTop: "20px" }}>
                <h3 style={{ fontSize: "15px", fontWeight: "bold", margin: "10px 0", borderBottom: "1px solid #eee", paddingBottom: "5px" }}>
                  I. CHI TIẾT DỊCH VỤ KHÁM BỆNH THÊM
                </h3>
                <table style={{ width: "100%", borderCollapse: "collapse", marginTop: "5px" }}>
                  <thead>
                    <tr style={{ backgroundColor: "#f3f4f6" }}>
                      <th style={{ border: "1px solid #d1d5db", padding: "8px 4px", width: "40px", textAlign: "center" }}>STT</th>
                      <th style={{ border: "1px solid #d1d5db", padding: "8px", textAlign: "left" }}>Tên dịch vụ</th>
                      <th style={{ border: "1px solid #d1d5db", padding: "8px", width: "150px", textAlign: "right" }}>Đơn giá</th>
                    </tr>
                  </thead>
                  <tbody>
                    {services.map((sItem, index) => (
                      <tr key={sItem.id || index}>
                        <td style={{ border: "1px solid #d1d5db", padding: "8px 4px", textAlign: "center" }}>{index + 1}</td>
                        <td style={{ border: "1px solid #d1d5db", padding: "8px" }}>
                          <span style={{ fontWeight: "bold" }}>{sItem.service?.name}</span>
                          <span style={{ fontSize: "12px", color: "#666", display: "block" }}>{sItem.service?.serviceCode}</span>
                        </td>
                        <td style={{ border: "1px solid #d1d5db", padding: "8px", textAlign: "right", fontWeight: "bold" }}>
                          {sItem.price.toLocaleString("vi-VN")}đ
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Prescription Table */}
            {items.length > 0 && (
              <div style={{ marginTop: "25px" }}>
                <h3 style={{ fontSize: "15px", fontWeight: "bold", margin: "10px 0", borderBottom: "1px solid #eee", paddingBottom: "5px" }}>
                  II. CHI TIẾT THUỐC KÊ ĐƠN
                </h3>
                <table style={{ width: "100%", borderCollapse: "collapse", marginTop: "5px" }}>
                  <thead>
                    <tr style={{ backgroundColor: "#f3f4f6" }}>
                      <th style={{ border: "1px solid #d1d5db", padding: "8px 4px", width: "40px", textAlign: "center" }}>STT</th>
                      <th style={{ border: "1px solid #d1d5db", padding: "8px", textAlign: "left" }}>Tên thuốc</th>
                      <th style={{ border: "1px solid #d1d5db", padding: "8px", width: "80px", textAlign: "center" }}>Đơn vị</th>
                      <th style={{ border: "1px solid #d1d5db", padding: "8px", width: "80px", textAlign: "center" }}>Số lượng</th>
                      <th style={{ border: "1px solid #d1d5db", padding: "8px", width: "120px", textAlign: "right" }}>Đơn giá</th>
                      <th style={{ border: "1px solid #d1d5db", padding: "8px", width: "120px", textAlign: "right" }}>Thành tiền</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item, index) => {
                      const unitPrice = item.price || item.medicine?.price || 0;
                      const lineTotal = item.quantity * unitPrice;
                      return (
                        <tr key={item.medicineId || index}>
                          <td style={{ border: "1px solid #d1d5db", padding: "8px 4px", textAlign: "center" }}>{index + 1}</td>
                          <td style={{ border: "1px solid #d1d5db", padding: "8px", fontWeight: "bold" }}>{item.medicine?.name}</td>
                          <td style={{ border: "1px solid #d1d5db", padding: "8px", textAlign: "center" }}>{item.medicine?.unit}</td>
                          <td style={{ border: "1px solid #d1d5db", padding: "8px", textAlign: "center", fontWeight: "bold" }}>{item.quantity}</td>
                          <td style={{ border: "1px solid #d1d5db", padding: "8px", textAlign: "right" }}>{unitPrice.toLocaleString("vi-VN")}đ</td>
                          <td style={{ border: "1px solid #d1d5db", padding: "8px", textAlign: "right", fontWeight: "bold" }}>
                            {lineTotal.toLocaleString("vi-VN")}đ
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {/* Breakdown Summary */}
            <div
              style={{
                marginTop: "30px",
                border: "2px solid #000",
                padding: "15px",
                backgroundColor: "#fff",
              }}
            >
              <h4 style={{ fontSize: "14px", fontWeight: "bold", margin: "0 0 10px 0", textTransform: "uppercase", borderBottom: "1px solid #000", paddingBottom: "5px" }}>
                TỔNG HỢP CHI PHÍ THANH TOÁN
              </h4>
              <div style={{ display: "flex", justifyContent: "space-between", margin: "5px 0", fontSize: "15px" }}>
                <span>Tổng tiền dịch vụ kỹ thuật khám thêm:</span>
                <span style={{ fontWeight: "bold" }}>{servicesTotal.toLocaleString("vi-VN")}đ</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", margin: "5px 0", fontSize: "15px" }}>
                <span>Tổng tiền thuốc cấp phát:</span>
                <span style={{ fontWeight: "bold" }}>{medicinesTotal.toLocaleString("vi-VN")}đ</span>
              </div>
              <div
                style={{
                  borderTop: "1px dashed #000",
                  margin: "10px 0 5px 0",
                  paddingTop: "10px",
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: "16px",
                  fontWeight: "bold",
                }}
              >
                <span>TỔNG TIỀN THU THỰC TẾ TẠI QUẦY:</span>
                <span style={{ fontSize: "18px" }}>
                  {totalAmount.toLocaleString("vi-VN")}đ
                </span>
              </div>
            </div>
          </div>
        </PrintLayout>
      </div>
    );
  }
);

InvoicePrint.displayName = "InvoicePrint";
