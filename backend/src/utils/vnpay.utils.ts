import crypto from 'crypto';
import qs from 'qs';

export function formatVnTime(date: Date): string {
    const d = new Date(date.toLocaleString('en-US', { timeZone: 'Asia/Ho_Chi_Minh' }));
    const pad = (n: number) => n.toString().padStart(2, '0');
    return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
}

export function sortObject(obj: Record<string, any>): Record<string, any> {
    const sorted: Record<string, any> = {};
    const keys = Object.keys(obj).sort();
    
    for (const key of keys) {
        const value = obj[key];
        if (value !== '' && value !== undefined && value !== null) {
            // Đối với hashing, VNPay yêu cầu encodeURIComponent nhưng thay thế %20 thành +
            sorted[key] = encodeURIComponent(value).replace(/%20/g, "+");
        }
    }
    return sorted;
}

export function generateHMAC(secretKey: string, signData: string): string {
    const hmac = crypto.createHmac('sha512', secretKey);
    return hmac.update(Buffer.from(signData, 'utf-8')).digest('hex');
}

export const verifyVnpaySignature = (vnp_Params: any, secureSecret: string): boolean => {
    const secureHash = vnp_Params['vnp_SecureHash'];
    const vnp_Params_copy = { ...vnp_Params };
    delete vnp_Params_copy['vnp_SecureHash'];
    delete vnp_Params_copy['vnp_SecureHashType'];

    const sortedParams = sortObject(vnp_Params_copy);
    const signData = qs.stringify(sortedParams, { encode: false });
    
    
    const signed = generateHMAC(secureSecret, signData);

    // So sánh không phân biệt chữ hoa/thường để tránh lỗi hex format
    const isValid = secureHash?.toLowerCase() === signed?.toLowerCase();
    
    if (!isValid) {
        console.warn("[VNPay Verify] Signature Mismatch!");
        console.warn("- VNPay Hash:", secureHash);
        console.warn("- Local Hash:", signed);
    }

    return isValid;
}
