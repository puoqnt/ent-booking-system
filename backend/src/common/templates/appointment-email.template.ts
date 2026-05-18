import dayjs from "dayjs";
import timezone from "dayjs/plugin/timezone";
import utc from "dayjs/plugin/utc";

dayjs.extend(utc);
dayjs.extend(timezone);

const TZ = "Asia/Ho_Chi_Minh";

export interface AppointmentEmailData {
  patientName: string;
  patientPhone: string;
  patientAddress: string | null;
  doctorTitle: string | null;
  doctorName: string;
  startTime: Date;
  endTime: Date;
  slotDate: Date;
  appointmentCode: string;
}

const formatDateTime = (date: Date): string =>
  dayjs(date).tz(TZ).format("HH:mm - DD/MM/YYYY");

const formatDate = (date: Date): string =>
  dayjs(date).tz(TZ).format("DD/MM/YYYY");

const formatTime = (date: Date): string => dayjs.utc(date).format("HH:mm");

const baseStyle = `
  font-family: 'Segoe UI', Arial, sans-serif;
  max-width: 600px;
  margin: 0 auto;
  background: #ffffff;
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid #e5e7eb;
`;

export const buildConfirmTemplate = (data: AppointmentEmailData): string => `
<!DOCTYPE html>
<html>
<head><meta charset="UTF-8" /></head>
<body style="margin:0;padding:20px;background:#f3f4f6;">
  <div style="${baseStyle}">
    <div style="background:linear-gradient(135deg,#4f46e5,#7c3aed);padding:32px 24px;text-align:center;">
      <h1 style="color:#fff;margin:0;font-size:22px;">🔔 Thông báo đặt lịch hẹn</h1>
      <p style="color:#c7d2fe;margin:8px 0 0;font-size:14px;">Phòng khám Tai Mũi Họng</p>
    </div>
    <div style="padding:28px 24px;">
      <p style="color:#374151;font-size:15px;">Xin chào <strong>${data.patientName}</strong>,</p>
      <p style="color:#6b7280;font-size:14px;line-height:1.6;">
        Cảm ơn bạn đã sử dụng dịch vụ đặt lịch khám của ENTClinic. Dưới đây là thông tin chi tiết:
      </p>
      <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:20px;margin:20px 0;">
        <table style="width:100%;border-collapse:collapse;">
          <tr>
            <td style="padding:8px 0;color:#6b7280;font-size:13px;width:35%;">👤 Bệnh nhân</td>
            <td style="padding:8px 0;color:#1e293b;font-weight:600;font-size:14px;">${data.patientName}</td>
          </tr>
          <tr>
            <td style="padding:8px 0;color:#6b7280;font-size:13px;">📞 Số điện thoại</td>
            <td style="padding:8px 0;color:#1e293b;font-weight:600;font-size:14px;font-family:monospace;">${data.patientPhone}</td>
          </tr>
          <tr>
            <td style="padding:8px 0;color:#6b7280;font-size:13px;">🏠 Địa chỉ</td>
            <td style="padding:8px 0;color:#1e293b;font-weight:600;font-size:14px;">${data.patientAddress || "Không có"}</td>
          </tr>
          <tr>
            <td style="padding:8px 0;color:#6b7280;font-size:13px;">🩺 Bác sĩ</td>
            <td style="padding:8px 0;color:#1e293b;font-weight:600;font-size:14px;">${data.doctorTitle ?? ""} ${data.doctorName}</td>
          </tr>
          <tr>
            <td style="padding:8px 0;color:#6b7280;font-size:13px;">📅 Ngày khám</td>
            <td style="padding:8px 0;color:#1e293b;font-weight:600;font-size:14px;">${formatDate(data.slotDate)}</td>
          </tr>
          <tr>
            <td style="padding:8px 0;color:#6b7280;font-size:13px;">⏰ Ca khám</td>
            <td style="padding:8px 0;color:#4f46e5;font-weight:700;font-size:15px;">${formatTime(data.startTime)} - ${formatTime(data.endTime)}</td>
          </tr>
          <tr>
            <td style="padding:8px 0;color:#6b7280;font-size:13px;border-top:1px dashed #cbd5e1;padding-top:12px;">🏷️ Mã lịch hẹn</td>
            <td style="padding:8px 0;color:#1e293b;font-weight:700;font-size:14px;font-family:monospace;border-top:1px dashed #cbd5e1;padding-top:12px;">${data.appointmentCode}</td>
          </tr>
        </table>
      </div>
      <p style="color:#6b7280;font-size:13px;line-height:1.6;">
        Hãy sắp xếp thời gian hợp lý và đến trước <strong>15 phút</strong> để làm thủ tục.
      </p>
    </div>
    <div style="background:#f8fafc;padding:16px 24px;text-align:center;border-top:1px solid #e5e7eb;">
      <p style="color:#9ca3af;font-size:12px;margin:0;">© 2025 Phòng khám Tai Mũi Họng · Email tự động, vui lòng không reply</p>
    </div>
  </div>
</body>
</html>
`;

export const buildReminderTemplate = (
  data: AppointmentEmailData,
  hoursLeft: number,
): string => `
<!DOCTYPE html>
<html>
<head><meta charset="UTF-8" /></head>
<body style="margin:0;padding:20px;background:#f3f4f6;">
  <div style="${baseStyle}">
    <div style="background:linear-gradient(135deg,#f59e0b,#d97706);padding:32px 24px;text-align:center;">
      <h1 style="color:#fff;margin:0;font-size:22px;">🔔 Nhắc lịch hẹn</h1>
      <p style="color:#fde68a;margin:8px 0 0;font-size:14px;">Còn <strong>${hoursLeft} tiếng</strong> nữa đến giờ khám</p>
    </div>
    <div style="padding:28px 24px;">
      <p style="color:#374151;font-size:15px;">Xin chào <strong>${data.patientName}</strong>,</p>
      <p style="color:#6b7280;font-size:14px;line-height:1.6;">
        Đây là thông báo nhắc nhở lịch hẹn khám của bạn vào <strong>${formatDateTime(data.startTime)}</strong>.
      </p>
      <div style="background:#fffbeb;border:1px solid #fde68a;border-radius:8px;padding:20px;margin:20px 0;">
        <table style="width:100%;border-collapse:collapse;">
          <tr>
            <td style="padding:8px 0;color:#92400e;font-size:13px;width:35%;">👤 Bệnh nhân</td>
            <td style="padding:8px 0;color:#1e293b;font-weight:600;font-size:14px;">${data.patientName}</td>
          </tr>
          <tr>
            <td style="padding:8px 0;color:#92400e;font-size:13px;">📞 Số điện thoại</td>
            <td style="padding:8px 0;color:#1e293b;font-weight:600;font-size:14px;font-family:monospace;">${data.patientPhone}</td>
          </tr>
          <tr>
            <td style="padding:8px 0;color:#92400e;font-size:13px;">🏠 Địa chỉ</td>
            <td style="padding:8px 0;color:#1e293b;font-weight:600;font-size:14px;">${data.patientAddress || "Không có"}</td>
          </tr>
          <tr>
            <td style="padding:8px 0;color:#92400e;font-size:13px;">🩺 Bác sĩ</td>
            <td style="padding:8px 0;color:#1e293b;font-weight:600;font-size:14px;">${data.doctorTitle ?? ""} ${data.doctorName}</td>
          </tr>
          <tr>
            <td style="padding:8px 0;color:#92400e;font-size:13px;">📅 Ngày khám</td>
            <td style="padding:8px 0;color:#1e293b;font-weight:600;font-size:14px;">${formatDate(data.slotDate)}</td>
          </tr>
          <tr>
            <td style="padding:8px 0;color:#92400e;font-size:13px;">⏰ Ca khám</td>
            <td style="padding:8px 0;color:#d97706;font-weight:700;font-size:15px;">${formatTime(data.startTime)} - ${formatTime(data.endTime)}</td>
          </tr>
          <tr>
            <td style="padding:8px 0;color:#92400e;font-size:13px;border-top:1px dashed #fde68a;padding-top:12px;">🏷️ Mã lịch hẹn</td>
            <td style="padding:8px 0;color:#1e293b;font-weight:700;font-size:14px;font-family:monospace;border-top:1px dashed #fde68a;padding-top:12px;">${data.appointmentCode}</td>
          </tr>
        </table>
      </div>
      <p style="color:#6b7280;font-size:13px;line-height:1.6;">
        Vui lòng đến trước <strong>15 phút</strong>. Nếu cần hủy hoặc dời lịch, vui lòng liên hệ phòng khám sớm nhất có thể.
      </p>
    </div>
    <div style="background:#f8fafc;padding:16px 24px;text-align:center;border-top:1px solid #e5e7eb;">
      <p style="color:#9ca3af;font-size:12px;margin:0;">© 2025 Phòng khám Tai Mũi Họng · Email tự động, vui lòng không reply</p>
    </div>
  </div>
</body>
</html>
`;
