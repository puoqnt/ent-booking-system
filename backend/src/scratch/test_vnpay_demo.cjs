
const crypto = require('crypto');
const qs = require('qs');

function sortObject(obj) {
    let sorted = {};
    let str = [];
    let key;
    for (key in obj){
        if (obj.hasOwnProperty(key)) {
        str.push(encodeURIComponent(key));
        }
    }
    str.sort();
    for (key = 0; key < str.length; key++) {
        sorted[str[key]] = encodeURIComponent(obj[str[key]]).replace(/%20/g, "+");
    }
    return sorted;
}

// Test data (Sandbox)
const tmnCode = "OH5G29CK";
const secretKey = "T7R6O8DDOJVRYPOMXBDBPS1BC5AFK2AX";
const vnpUrl_base = "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html";

const date = new Date();
const createDate = "20260410225840"; // Fixed for testing
const orderId = "225840"; // Fixed for testing

let vnp_Params = {};
vnp_Params['vnp_Version'] = '2.1.0';
vnp_Params['vnp_Command'] = 'pay';
vnp_Params['vnp_TmnCode'] = tmnCode;
vnp_Params['vnp_Locale'] = 'vn';
vnp_Params['vnp_CurrCode'] = 'VND';
vnp_Params['vnp_TxnRef'] = orderId;
vnp_Params['vnp_OrderInfo'] = 'Thanh toan cho ma GD:' + orderId;
vnp_Params['vnp_OrderType'] = 'other';
vnp_Params['vnp_Amount'] = 10000 * 100;
vnp_Params['vnp_ReturnUrl'] = "http://localhost:3000/booking/result";
vnp_Params['vnp_IpAddr'] = "127.0.0.1";
vnp_Params['vnp_CreateDate'] = createDate;

vnp_Params = sortObject(vnp_Params);

let signData = qs.stringify(vnp_Params, { encode: false });
let hmac = crypto.createHmac("sha512", secretKey);
let signed = hmac.update(new Buffer(signData, 'utf-8')).digest("hex"); 
vnp_Params['vnp_SecureHash'] = signed;
let finalUrl = vnpUrl_base + '?' + qs.stringify(vnp_Params, { encode: false });

console.log("---------------- REFERENCE LOGIC (DEMO) ----------------");
console.log("Sign Data:", signData);
console.log("Signed (Hash):", signed);
console.log("Final URL:", finalUrl);
console.log("---------------------------------------------------------");
