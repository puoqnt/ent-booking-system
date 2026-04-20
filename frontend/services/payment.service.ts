import instance from "@/config/axiosClient";
import type {
  CreatePaymentPayload,
  PaymentUrlResponse,
  MyHistoryResponse,
  VerifyPaymentResponse,
  VnpayReturnParams,
} from "@/types/payment";

export const paymentApi = {
  createPaymentUrl: async (
    data: CreatePaymentPayload,
  ): Promise<PaymentUrlResponse> => {
    const response = await instance.post<PaymentUrlResponse>(
      "/payments/create-payment-url",
      data,
    );
    return response.data;
  },
  verifyPayment: async (
    params: VnpayReturnParams,
  ): Promise<VerifyPaymentResponse> => {
    const response = await instance.get<VerifyPaymentResponse>(
      `/payments/verify`,
      {
        params: params,
      },
    );
    return response.data;
  },
  getMyHistory: async (): Promise<MyHistoryResponse> => {
    const response = await instance.get<MyHistoryResponse>(`/payments/history`);
    return response.data;
  },
  // Admin: Lấy toàn bộ lịch sử thanh toán
  getAll: async (): Promise<MyHistoryResponse> => {
    const res = await instance.get<MyHistoryResponse>("/payments/all");
    return res.data;
  },
};
