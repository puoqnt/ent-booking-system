import instance from "@/config/axiosClient";
import type {
  CreatePaymentPayload,
  PaymentUrlResponse,
  MyHistoryResponse,
  VerifyPaymentResponse,
  VnpayReturnParams,
} from "../types/payment";

export const paymentApi = {
  createPaymentUrl: async (
    data: CreatePaymentPayload,
  ): Promise<PaymentUrlResponse> => {
    try {
      const response = await instance.post<PaymentUrlResponse>(
        "/payments/create-payment-url",
        data,
      );
      return response.data;
    } catch (error) {
      console.error("Create payment url failed:", error);
      throw error;
    }
  },
  verifyPayment: async (
    params: VnpayReturnParams,
  ): Promise<VerifyPaymentResponse> => {
    try {
      const response = await instance.get<VerifyPaymentResponse>(
        `/payments/verify`,
        {
          params: params,
        },
      );
      return response.data;
    } catch (error) {
      console.error("Verify payment failed:", error);
      throw error;
    }
  },
  getMyHistory: async (): Promise<MyHistoryResponse> => {
    try {
      const response =
        await instance.get<MyHistoryResponse>(`/payments/history`);
      return response.data;
    } catch (error) {
      console.error("Get my history failed:", error);
      throw error;
    }
  },
  // Admin: Lấy toàn bộ lịch sử thanh toán
  getAll: async (): Promise<MyHistoryResponse> => {
    try {
      const res = await instance.get<MyHistoryResponse>("/payments/all");
      return res.data;
    } catch (error) {
      console.error("Get all payments failed:", error);
      throw error;
    }
  },
};
