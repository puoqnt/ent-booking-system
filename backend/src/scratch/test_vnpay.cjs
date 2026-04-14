
const crypto = require('crypto');
const qs = require('qs');

function sortObjectCurrent(obj) {
    const sorted = {};
    const str = [];
    
    for (const key in obj) {
        if (Object.prototype.hasOwnProperty.call(obj, key)) {
            str.push(encodeURIComponent(key));
        }
    }

    str.sort();

    for (let key = 0; key < str.length; key++) {
        const value = obj[decodeURIComponent(str[key])];
        if (value !== '' && value !== undefined && value !== null) {
            sorted[str[key]] = encodeURIComponent(value).replace(/%20/g, "+");
        }
    }
    return sorted;
}

function generateHMAC(secretKey, signData) {
    const hmac = crypto.createHmac('sha512', secretKey);
    return hmac.update(Buffer.from(signData, 'utf-8')).digest('hex');
}

// Test data
const tmnCode = "OH5G29CK";
const secretKey = "T7R6O8DDOJVRYPOMXBDBPS1BC5AFK2AX";
const vnp_Params = {
    vnp_Version: '2.1.0',
    vnp_Command: 'pay',
    vnp_TmnCode: tmnCode,
    vnp_Locale: 'vn',
    vnp_CurrCode: 'VND',
    vnp_TxnRef: 'TEST_123456',
    vnp_OrderInfo: 'Thanh toan hien phi dat lich',
    vnp_OrderType: 'other',
    vnp_Amount: 1000000, 
    vnp_ReturnUrl: 'http://localhost:3000/booking/result',
    vnp_IpAddr: '127.0.0.1',
    vnp_CreateDate: '20260410225840',
};

const sortedParams = sortObjectCurrent(vnp_Params);
const signData = qs.stringify(sortedParams, { encode: false });
const secureHash = generateHMAC(secretKey, signData);

const vnpUrl = `https://sandbox.vnpayment.vn/paymentv2/vpcpay.html?${qs.stringify(sortedParams, { encode: false })}&vnp_SecureHash=${secureHash}`;

console.log("Sign Data:", signData);
console.log("Secure Hash:", secureHash);
console.log("VNP URL:", vnpUrl);
