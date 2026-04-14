import 'dotenv/config';
import { prisma } from "../config/config.database";
import * as paymentService from "../modules/payment/payment.service";
import { fileStorage } from "../utils/file-storage.utils";
import { generateHMAC, sortObject } from "../utils/vnpay.utils";
import { vnpayConfig } from "../config/vnpay.config";
import qs from 'qs';

async function testPaymentLogic() {
    console.log("--- STARTING PAYMENT LOGIC TEST (PERSISTENT & ATOMIC) ---");
    
    try {
        // 1. Lấy một TimeSlot thực tế để test
        const slot = await prisma.timeSlot.findFirst({
            where: { status: 'available' }
        });

        if (!slot) {
            console.log("No available timeslot found. Please create one to test.");
            return;
        }

        const txnRef = `TEST_${Date.now()}`;
        const amount = 50000;
        
        const mockPayload = {
            appointmentData: {
                timeSlotId: slot.id,
                symptoms: "Test symptoms from scratchpad",
                bookForSelf: false,
                patientInfo: {
                    fullName: "Test Patient Name",
                    phone: "0987654321",
                    dateOfBirth: "1990-01-01",
                    gender: "male",
                    email: "test@example.com"
                }
            },
            amount: 50000
        };

        // 2. Lưu vào File Storage (Persistence)
        await fileStorage.save(txnRef, mockPayload);
        console.log("1. Data saved to DISK for txnRef:", txnRef);

        // 3. Mô phỏng VNPay Params & Tính toán chữ ký thật
        const vnp_Params: any = {
            vnp_TxnRef: txnRef,
            vnp_Amount: amount * 100,
            vnp_ResponseCode: '00',
            vnp_BankCode: 'NCB',
            vnp_TransactionNo: '12345',
            vnp_TransactionStatus: '00',
            vnp_OrderInfo: 'Test Order'
        };

        const sorted = sortObject(vnp_Params);
        const signData = qs.stringify(sorted, { encode: false });
        vnp_Params.vnp_SecureHash = generateHMAC(vnpayConfig.secureSecret, signData);

        // 4. CHẠY LUỒNG IPN TRƯỚC (Dựng lại race condition)
        console.log("2. Simulating IPN flow...");
        const ipnResult = await paymentService.processVnpayIpn(vnp_Params);
        console.log("IPN Result:", ipnResult);

        // 5. KIỂM TRA TRẠNG THÁI Appointment
        const checkApp = await prisma.appointment.findFirst({
            where: { timeSlotId: slot.id, patient: { fullName: "Test Patient Name" } },
            orderBy: { createdAt: 'desc' },
            include: { patient: true }
        });

        console.log("3. Verification - Appointment Status should be PENDING:", checkApp?.status);
        if (checkApp?.status === 'pending') {
            console.log("✅ SUCCESS: Status is PENDING as requested.");
        } else {
            console.log("❌ FAILURE: Status is", checkApp?.status);
        }

        // 6. CHẠY LUỒNG REDIRECT (Race Condition)
        console.log("4. Simulating Redirect flow after IPN...");
        const redirectResult = await paymentService.verifyAndCreateAppointment(vnp_Params);
        
        console.log("Redirect Result Success:", redirectResult.success);
        console.log("Redirect Result Appointment ID Match:", redirectResult.appointment?.id === checkApp?.id);

        if (redirectResult.success && redirectResult.appointment?.id === checkApp?.id) {
            console.log("✅ SUCCESS: Race condition handled correctly. Returned existing appointment.");
        } else {
            console.log("❌ FAILURE: Race condition failed.");
        }

        // CLEANUP
        if (checkApp) {
            await prisma.payment.deleteMany({ where: { appointmentId: checkApp.id } });
            await prisma.appointment.delete({ where: { id: checkApp.id } });
            // Trả lại slot
            await prisma.timeSlot.update({ where: { id: slot.id }, data: { bookedCount: 0, status: 'available' } });
            console.log("Cleanup done.");
        }

    } catch (err: any) {
        console.error("TEST FAILED with error:", err.message);
    } finally {
        await prisma.$disconnect();
    }
}

testPaymentLogic();
