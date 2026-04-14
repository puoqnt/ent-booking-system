const cleanValue = (val: any): string => {
  if (typeof val !== 'string') return '';
  return val.replace(/^["']|["']$/g, '').trim();
};

export const vnpayConfig = {
  tmnCode: cleanValue(process.env.VNP_TMN_CODE),
  secureSecret: cleanValue(process.env.VNP_HASH_SECRET),
  vnpayHost: cleanValue(process.env.VNP_HOST),
};