import { AppointmentResponse, CreateAppointmentPayload } from "./appointment";

export interface CreatePaymentPayload {
  appointmentData: CreateAppointmentPayload;
  amount: number;
  bankCode?: string; // VNPAYQR | VNBANK | INTCARD | undefined
}

export interface PaymentUrlResponse {
  success: boolean;
  paymentUrl: string;
}

export interface PaymentHistoryItem {
  id: string;
  amount: number;
  status: string;
  vnpTxnRef: string;
  vnpBankCode: string | null;
  vnpTransactionNo: string | null;
  vnpOrderInfo: string | null;
  createdAt: string;
  appointment: AppointmentResponse;
}

export interface MyHistoryResponse {
  success: boolean;
  data: PaymentHistoryItem[];
}

export interface VerifyPaymentResponse {
  success: boolean;
  appointment?: AppointmentResponse;
  message?: string;
}

export interface VnpayReturnParams {
  [key: string]: string | string[] | undefined;
  vnp_Amount?: string;
  vnp_BankCode?: string;
  vnp_BankTranNo?: string;
  vnp_CardType?: string;
  vnp_OrderInfo?: string;
  vnp_PayDate?: string;
  vnp_ResponseCode?: string;
  vnp_TmnCode?: string;
  vnp_TransactionNo?: string;
  vnp_TransactionStatus?: string;
  vnp_TxnRef?: string;
  vnp_SecureHash?: string;
}
