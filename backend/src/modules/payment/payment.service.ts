import { verifyVnpaySignature } from '../../utils/vnpay.utils';
import { vnpayConfig } from '../../config/vnpay.config';
import { appointmentService } from '../appointment/appointment.service';
import { fileStorage } from '../../utils/file-storage.utils';
import { prisma } from '../../config/config.database';

/**
 * Xử lý chung việc tạo Appointment và Payment
 */
const createAppointmentAndPayment = async (txnRef: string, amount: number, vnp_Params: any, payload: any) => {
    // In log debug theo yêu cầu của user
    console.log("[DEBUG] Full Payload from cache:", JSON.stringify(payload, null, 2));

    const appointmentData = payload.appointmentData || payload;
    const userId = payload.userId; // Lấy userId đã được bảo toàn trong cache
    
    try {
        console.log(`[Payment] Khởi tạo tạo lịch cho ${txnRef}...`);
        
        // 1. Tạo bản ghi đặt lịch (truyền kèm userId)
        const appointment = await appointmentService.create(appointmentData, userId);
        console.log(`[Payment] Đã tạo Appointment ID: ${appointment.id}`);

        // 3. Tạo bản ghi thanh toán (Dùng catch P2002 để xử lý Race Condition)
        let payment;
        try {
            payment = await prisma.payment.create({
                data: {
                    appointmentId: appointment.id,
                    amount: amount,
                    method: 'vnpay',
                    status: 'success',
                    vnpTxnRef: txnRef,
                    vnpBankCode: vnp_Params['vnp_BankCode'],
                    vnpResponseCode: vnp_Params['vnp_ResponseCode'],
                    vnpTransactionNo: vnp_Params['vnp_TransactionNo'],
                    vnpTransactionStatus: vnp_Params['vnp_TransactionStatus'],
                    vnpOrderInfo: vnp_Params['vnp_OrderInfo'],
                }
            });
            console.log(`[Payment] Đã tạo Payment record cho: ${txnRef}`);
        } catch (dbError: any) {
            // Nếu lỗi P2002 (Unique constraint) có nghĩa là luồng song song (IPN/Redirect) đã tạo rồi
            if (dbError.code === 'P2002') {
                console.log(`[Payment] Race condition detected: Payment ${txnRef} đã tồn tại trong DB. Đang lấy bản ghi cũ...`);
                const existing = await prisma.payment.findUnique({
                    where: { vnpTxnRef: txnRef },
                    include: { appointment: true }
                });
                if (existing) {
                    return { success: true, appointment: existing.appointment };
                }
            }
            throw dbError;
        }

        // 4. Xóa dữ liệu tạm (File Storage)
        await fileStorage.delete(txnRef);

        return {
            success: true,
            appointment: appointment
        };
    } catch (error: any) {
        console.error(`[Payment] Lỗi tạo lịch cho ${txnRef}:`, error.message);
        throw error;
    }
};

export const processVnpayIpn = async (vnp_Params: any) => {
    const isVerified = verifyVnpaySignature(vnp_Params, vnpayConfig.secureSecret);
    if (!isVerified) return { RspCode: '97', Message: 'Invalid signature' };

    const txnRef = vnp_Params['vnp_TxnRef'];
    const amount = Number(vnp_Params['vnp_Amount']) / 100;
    const responseCode = vnp_Params['vnp_ResponseCode'];

    // Kiểm tra trùng lặp
    const existingPayment = await prisma.payment.findUnique({ where: { vnpTxnRef: txnRef } });
    if (existingPayment) return { RspCode: '02', Message: 'Order already confirmed' };

    const payload = await fileStorage.get(txnRef);
    if (!payload && responseCode === '00') return { RspCode: '01', Message: 'Order not found or expired' };

    if (responseCode === '00' && payload) {
        try {
            await createAppointmentAndPayment(txnRef, amount, vnp_Params, payload);
            return { RspCode: '00', Message: 'Confirm Success' };
        } catch (error) {
            return { RspCode: '99', Message: 'Unknown error' };
        }
    }

    await fileStorage.delete(txnRef);
    return { RspCode: '00', Message: 'Confirm Success (Failed status ignored)' };
}

// Xác thực và tạo lịch hẹn từ luồng Return (Redirect)
export const verifyAndCreateAppointment = async (vnp_Params: any) => {
    const isVerified = verifyVnpaySignature(vnp_Params, vnpayConfig.secureSecret);
    const txnRef = vnp_Params['vnp_TxnRef'];
    const amount = Number(vnp_Params['vnp_Amount']) / 100;
    const responseCode = vnp_Params['vnp_ResponseCode'];

    console.log(`[VNPay Return] Đang xác thực Giao dịch: ${txnRef}`);
    
    if (!isVerified) {
        console.warn("[VNPay Return] Chữ ký không hợp lệ!");
        throw new Error('Chữ ký không hợp lệ từ VNPay.');
    }

    if (responseCode !== '00') {
        throw new Error(`Thanh toán không thành công. Mã lỗi: ${responseCode}`);
    }

    // 1. Kiểm tra xem IPN đã tạo lịch chưa
    const existingPayment = await prisma.payment.findUnique({
        where: { vnpTxnRef: txnRef },
        include: {
            appointment: {
                include: {
                    patient: true,
                    timeSlot: { include: { doctor: true } }
                }
            }
        }
    });

    if (existingPayment) {
        console.log(`[VNPay Return] Lịch hẹn đã tồn tại (đã xử lý bởi IPN): ${txnRef}`);
        return {
            success: true,
            appointment: existingPayment.appointment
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
                        timeSlot: { include: { doctor: true } }
                    }
                }
            }
        });

        if (doubleCheck) {
            return {
                success: true,
                appointment: doubleCheck.appointment
            };
        }

        console.error(`[VNPay Return] LỖI: Không tìm thấy Payload cho TxnRef: ${txnRef}`);
        throw new Error('Không tìm thấy thông tin đặt lịch. Có thể phiên làm việc đã hết hạn hoặc đã được xử lý.');
    }

    const result = await createAppointmentAndPayment(txnRef, amount, vnp_Params, payload);
    return result;
}

// Kiểm tra trạng thái thanh toán để Frontend đồng bộ
export const verifyPaymentStatus = async (txnRef: string) => {
    return await prisma.payment.findUnique({
        where: { vnpTxnRef: txnRef },
        include: {
            appointment: {
                include: {
                    patient: true,
                    timeSlot: { include: { doctor: true } }
                }
            }
        }
    });
}

//Admin: Lấy danh sách thanh toán từ db
export const getAllPayments = async () => {
    return await prisma.payment.findMany({
        include: {
            appointment: {
                include: {
                    patient: true,
                    timeSlot: { include: { doctor: true } }
                }
            }
        },
        orderBy: {
            createdAt: 'desc' // Đưa giao dịch mới nhất lên đầu
        }
    });
}

//User: Lấy lịch sử thanh toán của bản thân 
export const getUserPayments = async (userId: string) => {
    return await prisma.payment.findMany({
        where: {
            appointment: {
                bookedById: userId // Lọc theo người thực hiện đặt lịch
            }
        },
        include: {
            appointment: {
                include: {
                    patient: true,
                    timeSlot: { include: { doctor: true } }
                }
            }
        },
        orderBy: {
            createdAt: 'desc'
        }
    });
}
