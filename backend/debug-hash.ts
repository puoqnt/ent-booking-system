import crypto from 'crypto';
import qs from 'qs';

function sortObject(obj: Record<string, any>): Record<string, any> {
    const sorted: Record<string, any> = {};
    const str: string[] = [];
    for (const key in obj) {
        if (Object.prototype.hasOwnProperty.call(obj, key)) {
            str.push(encodeURIComponent(key));
        }
    }
    str.sort();
    for (let key = 0; key < str.length; key++) {
        const originalKey = decodeURIComponent(str[key]);
        const value = obj[originalKey];
        if (value !== '' && value !== undefined && value !== null) {
            sorted[str[key]] = encodeURIComponent(value).replace(/%20/g, "+");
        }
    }
    return sorted;
}

function generateHMAC(secretKey: string, signData: string): string {
    const hmac = crypto.createHmac('sha512', secretKey);
    return hmac.update(Buffer.from(signData, 'utf-8')).digest('hex');
}

const secretKey = "T7R6O8DDOJVRYPOMXBDBPS1BC5AFK2AX";
const vnp_Params = {
    vnp_Amount: "5000000",
    vnp_BankCode: "NCB",
    vnp_BankTranNo: "VNP15503937",
    vnp_CardType: "ATM",
    vnp_OrderInfo: "Thanh toan cho ma GD:20260420092142679",
    vnp_PayDate: "20260420092202",
    vnp_ResponseCode: "00",
    vnp_TmnCode: "OH5G29CK",
    vnp_TransactionNo: "15503937",
    vnp_TransactionStatus: "00",
    vnp_TxnRef: "20260420092142679"
};

const sortedParams = sortObject(vnp_Params);
const signData = qs.stringify(sortedParams, { encode: false });
const signed = generateHMAC(secretKey, signData);

console.log("Sign Data:", signData);
console.log("Calculated Hash:", signed);
console.log("Expected Hash:  ", "1164c1519756cc8e4af64d7aa7818bf5790f033e1500a041d05623aba43a82adc0dfa943734daf57552f4eb151c5324327441f3579aa8ba0d96f563c71c348e4");
console.log("Match:", signed === "1164c1519756cc8e4af64d7aa7818bf5790f033e1500a041d05623aba43a82adc0dfa943734daf57552f4eb151c5324327441f3579aa8ba0d96f563c71c348e4");
