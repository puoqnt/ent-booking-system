import dayjs from "dayjs";
import timezone from "dayjs/plugin/timezone";
import utc from "dayjs/plugin/utc";
import { AppointmentEmailData } from "./appointment-email.template";

dayjs.extend(utc);
dayjs.extend(timezone);

const TZ = "Asia/Ho_Chi_Minh";

const baseStyle = `
  font-family: 'Segoe UI', Arial, sans-serif;
  max-width: 600px;
  margin: 0 auto;
  background: #ffffff;
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid #e5e7eb;
`;

export interface PaymentEmailData extends AppointmentEmailData {
  amount: number;
  vnpTxnRef: string;
  bankCode?: string;
  paidAt: string; // ISO string — thời điểm thanh toán
}

const formatDate = (date: Date): string =>
  dayjs(date).tz(TZ).format("DD/MM/YYYY");

const formatTime = (date: Date): string => dayjs.utc(date).format("HH:mm");

const formatMoney = (amount: number): string =>
  amount.toLocaleString("vi-VN") + " VNĐ";

const formatPaidAt = (isoStr: string): string =>
  dayjs(isoStr).tz(TZ).format("HH:mm - DD/MM/YYYY");

export const buildPaymentTemplate = (data: PaymentEmailData): string => `
<!DOCTYPE html>
<html>
<head><meta charset="UTF-8" /></head>
<body style="margin:0;padding:20px;background:#f3f4f6;">
  <div style="${baseStyle}">
    <div style="background:linear-gradient(135deg,#059669,#10b981);padding:32px 24px;text-align:center;">
      <div style="font-size:40px;margin-bottom:12px;">✅</div>
      <h1 style="color:#fff;margin:0;font-size:22px;">Thanh toán thành công</h1>
      <p style="color:#a7f3d0;margin:8px 0 0;font-size:14px;">Phòng khám Tai Mũi Họng · ENTClinic</p>
    </div>
    <div style="padding:28px 24px;">
      <p style="color:#374151;font-size:15px;">Xin chào <strong>${data.patientName}</strong>,</p>
      <p style="color:#6b7280;font-size:14px;line-height:1.6;">
        Hệ thống đã ghi nhận khoản thanh toán phí đặt lịch khám của bạn. Dưới đây là chi tiết giao dịch:
      </p>
      <div style="background:#ecfdf5;border:1px solid #6ee7b7;border-radius:8px;padding:20px;margin:20px 0;">
        <p style="margin:0 0 12px;font-size:11px;font-weight:700;color:#065f46;text-transform:uppercase;letter-spacing:0.05em;">Thông tin thanh toán</p>
        <table style="width:100%;border-collapse:collapse;">
          <tr>
            <td style="padding:8px 0;color:#065f46;font-size:13px;width:40%;">💰 Số tiền</td>
            <td style="padding:8px 0;color:#065f46;font-weight:800;font-size:18px;">${formatMoney(data.amount)}</td>
          </tr>
          <tr>
            <td style="padding:8px 0;color:#065f46;font-size:13px;">🏦 Ngân hàng</td>
            <td style="padding:8px 0;color:#1e293b;font-weight:600;font-size:14px;">${data.bankCode || "VNPay"}</td>
          </tr>
          <tr>
            <td style="padding:8px 0;color:#065f46;font-size:13px;">🔖 Mã giao dịch</td>
            <td style="padding:8px 0;color:#1e293b;font-weight:700;font-size:13px;font-family:monospace;">${data.vnpTxnRef}</td>
          </tr>
          <tr>
            <td style="padding:8px 0;color:#065f46;font-size:13px;">🕐 Thời gian TT</td>
            <td style="padding:8px 0;color:#1e293b;font-weight:600;font-size:14px;">${formatPaidAt(data.paidAt)}</td>
          </tr>
        </table>
      </div>
      <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:20px;margin:20px 0;">
        <p style="margin:0 0 12px;font-size:11px;font-weight:700;color:#475569;text-transform:uppercase;letter-spacing:0.05em;">Thông tin lịch hẹn</p>
        <table style="width:100%;border-collapse:collapse;">
          <tr>
            <td style="padding:6px 0;color:#6b7280;font-size:13px;width:40%;">👤 Bệnh nhân</td>
            <td style="padding:6px 0;color:#1e293b;font-weight:600;font-size:14px;">${data.patientName}</td>
          </tr>
          <tr>
            <td style="padding:6px 0;color:#6b7280;font-size:13px;">🩺 Bác sĩ</td>
            <td style="padding:6px 0;color:#1e293b;font-weight:600;font-size:14px;">${data.doctorTitle ?? ""} ${data.doctorName}</td>
          </tr>
          <tr>
            <td style="padding:6px 0;color:#6b7280;font-size:13px;">📅 Ngày khám</td>
            <td style="padding:6px 0;color:#1e293b;font-weight:600;font-size:14px;">${formatDate(data.slotDate)}</td>
          </tr>
          <tr>
            <td style="padding:6px 0;color:#6b7280;font-size:13px;">⏰ Ca khám</td>
            <td style="padding:6px 0;color:#4f46e5;font-weight:700;font-size:15px;">${formatTime(data.startTime)} - ${formatTime(data.endTime)}</td>
          </tr>
          <tr>
            <td style="padding:6px 0;color:#6b7280;font-size:13px;border-top:1px dashed #cbd5e1;padding-top:12px;">🏷️ Mã lịch hẹn</td>
            <td style="padding:6px 0;color:#1e293b;font-weight:700;font-size:14px;font-family:monospace;border-top:1px dashed #cbd5e1;padding-top:12px;">${data.appointmentCode}</td>
          </tr>
        </table>
      </div>
      <p style="color:#6b7280;font-size:13px;line-height:1.6;">
        Vui lòng lưu lại email này làm bằng chứng thanh toán. Hẹn gặp bạn vào ngày khám!
      </p>
    </div>
    <div style="background:#f8fafc;padding:16px 24px;text-align:center;border-top:1px solid #e5e7eb;">
      <p style="color:#9ca3af;font-size:12px;margin:0;">© 2025 Phòng khám Tai Mũi Họng · Email tự động, vui lòng không reply</p>
    </div>
  </div>
</body>
</html>
`;
