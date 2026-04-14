import { Request, Response } from 'express';
import { vnpayConfig } from '../../config/vnpay.config';
import { formatVnTime, generateHMAC, sortObject } from '../../utils/vnpay.utils';
import qs from 'qs';
import { fileStorage } from '../../utils/file-storage.utils';
import * as paymentService from './payment.service';
import dayjs from 'dayjs';
import timezone from 'dayjs/plugin/timezone.js';
import utc from 'dayjs/plugin/utc.js';
import fs from 'fs';
import path from 'path';

dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.tz.setDefault('Asia/Ho_Chi_Minh');


// Trợ giúp làm sạch config (bỏ ngoặc kép và khoảng trắng)
const cleanConfig = (val: string | undefined): string => {
    if (!val) return '';
    return val.replace(/^["']|["']$/g, '').trim();
};

export const createPaymentUrl = async (req: Request, res: Response) => {
    try {
        const validateData = req.body;
        
        // Chuẩn hóa IP: Loại bỏ prefix IPv6 (::ffff:)
        let ipAddr = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || '127.0.0.1';
        if (ipAddr.includes('::ffff:')) {
            ipAddr = ipAddr.replace('::ffff:', '');
        }
        if (ipAddr === '::1') {
            ipAddr = '127.0.0.1';
        }
        
        // Dùng định dạng số thuần túy cho vnp_TxnRef (YYYYMMDDHHmmss)
        const now = dayjs().tz();
        const createDate = now.format('YYYYMMDDHHmmss');
        const txnRef = `${createDate}${Math.floor(Math.random() * 1000)}`;

        // Lưu dữ liệu vào File Storage để đảm bảo tính bền vững (không mất khi restart server)
        await fileStorage.save(txnRef, {
            ...validateData,
            userId: req.user?.userId
        });

        const tmnCode = cleanConfig(process.env.VNP_TMN_CODE);
        const secretKey = cleanConfig(process.env.VNP_HASH_SECRET);
        const amount = Math.floor(Number(validateData.amount));

        if (isNaN(amount) || amount <= 0) {
            throw new Error('Số tiền không hợp lệ: ' + validateData.amount);
        }

        let vnp_Params: any = {
            vnp_Version: '2.1.0',
            vnp_Command: 'pay',
            vnp_TmnCode: tmnCode,
            vnp_Locale: 'vn',
            vnp_CurrCode: 'VND',
            vnp_TxnRef: txnRef,
            vnp_OrderInfo: 'Thanh toan cho ma GD:' + txnRef,
            vnp_OrderType: 'other',
            vnp_Amount: amount * 100, 
            vnp_ReturnUrl: cleanConfig(process.env.VNP_RETURN_URL),
            vnp_IpAddr: ipAddr,
            vnp_CreateDate: createDate,
        };

        const sortedParams = sortObject(vnp_Params);
        const signData = qs.stringify(sortedParams, { encode: false });
        const secureHash = generateHMAC(secretKey, signData);

        const vnpUrl = `${vnpayConfig.vnpayHost}?${qs.stringify(sortedParams, { encode: false })}&vnp_SecureHash=${secureHash}`;
        
        // Ghi log debug thực tế để đối chiếu
        const debugInfo = {
            txnRef,
            createDate,
            signData,
            secureHash,
            vnpUrl,
            params: vnp_Params,
            env: {
                tmnCode,
                secretKey_length: secretKey.length,
                returnUrl: vnp_Params.vnp_ReturnUrl
            }
        };

        const logPath = path.join(process.cwd(), 'last_vnpay_debug.json');
        fs.writeFileSync(logPath, JSON.stringify(debugInfo, null, 2));

        return res.status(200).json(vnpUrl);
    } catch (error: any) {
        if (error.name === 'ZodError') {
            return res.status(400).json({success: false, message: error.message });
        }
        return res.status(500).json({success: false, message: error.message });
    }
}

export const vnpayIpn = async (req: Request, res: Response) => {
    try {
        //vnpay gọi webhook
        const result = await paymentService.processVnpayIpn(req.query);
        return res.status(200).json(result);
    } catch (error: any) {
        return res.status(200).json({ RspCode: '99', Message: 'Unknown error' });
    }
}
export const vnpayVerify = async (req: Request, res: Response) => {
    try {
        const vnp_Params = req.query;
        // Logic mới: Xác thực và tạo Appointment ngay tại đây nếu cần
        const result = await paymentService.verifyAndCreateAppointment(vnp_Params);

        return res.status(200).json({
            success: true,
            appointment: result.appointment
        });
    } catch (error: any) {
        console.error("[vnpayVerify Error]:", error.message);
        return res.status(400).json({ 
            status: 'error', 
            message: error.message 
        });
    }
}

export const getMyPayments = async (req: Request, res: Response) => {
    try {
        const userId = req.user?.userId;
        if (!userId) {
            return res.status(401).json({ success: false, message: "Bạn cần đăng nhập để xem lịch sử" });
        }
        
        const payments = await paymentService.getUserPayments(userId);
        return res.status(200).json({
            success: true,
            data: payments
        });
    } catch (error: any) {
        console.error("[getMyPayments Error]:", error.message);
        return res.status(500).json({ 
            success: false, 
            message: "Lỗi khi lấy lịch sử thanh toán" 
        });
    }
}
