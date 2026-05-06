import { verifyVnpaySignature } from "../../utils/vnpay.utils";
import { vnpayConfig } from "../../config/vnpay.config";
import { appointmentService } from "../appointment/appointment.service";
import { scheduleReminderJobs } from "../../common/workers/email.scheduler";
import { fileStorage } from "../../utils/file-storage.utils";
import { prisma } from "../../config/config.database";

/**
 * Xử lý chung việc tạo Appointment và Payment
 */
const createAppointmentAndPayment = async (
  txnRef: string,
  amount: number,
  vnp_Params: any,
  payload: any,
) => {
  const appointmentData = payload.appointmentData || payload;
  const userId = payload.userId;

  return await prisma.$transaction(async (tx) => {
    // Kiểm tra lại để tránh race condition
    const existing = await tx.payment.findUnique({
      where: { vnpTxnRef: txnRef },
      include: { appointment: true },
    });
    if (existing) {
      return { success: true, appointment: existing.appointment };
    }

    const appointment = await appointmentService.create(
      appointmentData,
      userId,
      tx,
    );

    // Tạo bản ghi thanh toán
    await tx.payment.create({
      data: {
        appointmentId: appointment.id,
        amount: amount,
        method: "vnpay",
        status: "success",
        vnpTxnRef: txnRef,
        vnpBankCode: vnp_Params["vnp_BankCode"],
        vnpResponseCode: vnp_Params["vnp_ResponseCode"],
        vnpTransactionNo: vnp_Params["vnp_TransactionNo"],
        vnpTransactionStatus: vnp_Params["vnp_TransactionStatus"],
        vnpOrderInfo: vnp_Params["vnp_OrderInfo"],
      },
    });

    // Xóa dữ liệu tạm
    await fileStorage.delete(txnRef);

    // Fire-and-forget: schedule email jobs (cả confirm + payment)
    scheduleReminderJobs(appointment.id, appointment.timeSlot.startTime, {
      amount,
      vnpTxnRef: txnRef,
      bankCode: vnp_Params["vnp_BankCode"],
      paidAt: new Date().toISOString(),
    }).catch((err: Error) =>
      console.error("[EmailScheduler] Failed to schedule jobs:", err.message),
    );

    return {
      success: true,
      appointment: appointment,
    };
  });
};

//Server-Side Payment
export const processVnpayIpn = async (vnp_Params: any) => {
  const isVerified = verifyVnpaySignature(vnp_Params, vnpayConfig.secureSecret);
  if (!isVerified) return { RspCode: "97", Message: "Invalid signature" };

  const txnRef = vnp_Params["vnp_TxnRef"];
  const amount = Number(vnp_Params["vnp_Amount"]) / 100;
  const responseCode = vnp_Params["vnp_ResponseCode"];

  // Kiểm tra trùng lặp
  const existingPayment = await prisma.payment.findUnique({
    where: { vnpTxnRef: txnRef },
  });
  if (existingPayment)
    return { RspCode: "02", Message: "Order already confirmed" };

  const payload = await fileStorage.get(txnRef);
  if (!payload && responseCode === "00")
    return { RspCode: "01", Message: "Order not found or expired" };

  if (responseCode === "00" && payload) {
    try {
      await createAppointmentAndPayment(txnRef, amount, vnp_Params, payload);
      return { RspCode: "00", Message: "Confirm Success" };
    } catch (error) {
      return { RspCode: "99", Message: "Unknown error" };
    }
  }

  await fileStorage.delete(txnRef);
  return { RspCode: "00", Message: "Confirm Success (Failed status ignored)" };
};

// Client-Side Payment Redirect
export const verifyAndCreateAppointment = async (vnp_Params: any) => {
  const isVerified = verifyVnpaySignature(vnp_Params, vnpayConfig.secureSecret);
  const txnRef = vnp_Params["vnp_TxnRef"];
  const amount = Number(vnp_Params["vnp_Amount"]) / 100;
  const responseCode = vnp_Params["vnp_ResponseCode"];

  if (!isVerified) {
    throw new Error("Chữ ký không hợp lệ từ VNPay.");
  }

  if (responseCode !== "00") {
    throw new Error(`Thanh toán không thành công. Mã lỗi: ${responseCode}`);
  }

  // 1. Kiểm tra xem IPN đã tạo lịch chưa
  const existingPayment = await prisma.payment.findUnique({
    where: { vnpTxnRef: txnRef },
    include: {
      appointment: {
        include: {
          patient: true,
          timeSlot: { include: { doctor: true } },
        },
      },
    },
  });

  if (existingPayment) {
    return {
      success: true,
      appointment: existingPayment.appointment,
    };
  }

  // 2. Nếu chưa có trong DB, tiến hành kiểm tra File Storage
  let payload = await fileStorage.get(txnRef);

  if (!payload) {
    const doubleCheck = await prisma.payment.findUnique({
      where: { vnpTxnRef: txnRef },
      include: {
        appointment: {
          include: {
            patient: true,
            timeSlot: { include: { doctor: true } },
          },
        },
      },
    });

    if (doubleCheck) {
      return {
        success: true,
        appointment: doubleCheck.appointment,
      };
    }

    throw new Error(
      "Không tìm thấy thông tin đặt lịch. Có thể phiên làm việc đã hết hạn hoặc đã được xử lý.",
    );
  }

  const result = await createAppointmentAndPayment(
    txnRef,
    amount,
    vnp_Params,
    payload,
  );
  return result;
};

// Kiểm tra trạng thái thanh toán
export const verifyPaymentStatus = async (txnRef: string) => {
  return await prisma.payment.findUnique({
    where: { vnpTxnRef: txnRef },
    include: {
      appointment: {
        include: {
          patient: true,
          timeSlot: { include: { doctor: true } },
        },
      },
    },
  });
};

//Admin: Lấy danh sách thanh toán từ db
export const getAllPayments = async () => {
  return await prisma.payment.findMany({
    include: {
      appointment: {
        include: {
          patient: true,
          timeSlot: { include: { doctor: true } },
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });
};

//User: Lấy lịch sử thanh toán của bản thân
export const getUserPayments = async (userId: string) => {
  return await prisma.payment.findMany({
    where: {
      appointment: {
        bookedById: userId, // Lọc theo người thực hiện đặt lịch
      },
    },
    include: {
      appointment: {
        include: {
          patient: true,
          timeSlot: { include: { doctor: true } },
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });
};
