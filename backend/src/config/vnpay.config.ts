const cleanValue = (val: any): string => {
  if (typeof val !== "string") return "";
  return val.replace(/^["']|["']$/g, "").trim();
};

export const vnpayConfig = {
  tmnCode: cleanValue(process.env.VNP_TMN_CODE),
  secureSecret: cleanValue(process.env.VNP_HASH_SECRET),
  vnpayHost: cleanValue(process.env.VNP_HOST),
  returnUrl: cleanValue(process.env.VNP_RETURN_URL),

  defaultParams: {
    vnp_Version: "2.1.0",
    vnp_Command: "pay",
    vnp_BankCode: "NCB",
    vnp_Locale: "vn",
    vnp_CurrCode: "VND",
    vnp_OrderType: "other",
  },
};
