import { formatVnTime, generateHMAC, sortObject } from '../utils/vnpay.utils.js';
import qs from 'qs';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(process.cwd(), 'backend', '.env') });

const testFix = () => {
    // Giả lập dữ liệu từ frontend
    const validateData = { amount: 50000 };
    const ipAddr = '127.0.0.1';
    const txnRef = 'TMH_TEST_DEBUG_123';
    const createDate = '20260410225840'; // Cố định để so với demo

    const vnpayConfig = {
        tmnCode: process.env.VNP_TMN_CODE,
        secureSecret: process.env.VNP_HASH_SECRET,
        vnpayHost: process.env.VNP_HOST
    };

    let vnp_Params: any = {
        vnp_Version: '2.1.0',
        vnp_Command: 'pay',
        vnp_TmnCode: vnpayConfig.tmnCode,
        vnp_Locale: 'vn',
        vnp_CurrCode: 'VND',
        vnp_TxnRef: txnRef,
        vnp_OrderInfo: 'Thanh toan cho ma GD:' + txnRef,
        vnp_OrderType: 'other',
        vnp_Amount: Math.floor(Number(validateData.amount)) * 100, 
        vnp_ReturnUrl: process.env.VNP_RETURN_URL,
        vnp_IpAddr: ipAddr,
        vnp_CreateDate: createDate,
    };

    const sortedParams = sortObject(vnp_Params);
    const signData = qs.stringify(sortedParams, { encode: false });
    const secureHash = generateHMAC(vnpayConfig.secureSecret as string, signData);

    console.log("--- DEBUG REAL LOGIC ---");
    console.log("TMN_CODE:", vnpayConfig.tmnCode);
    console.log("Sign Data:", signData);
    console.log("Secure Hash:", secureHash);
    console.log("-------------------------");
};

testFix();
