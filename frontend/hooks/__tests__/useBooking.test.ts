import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';

// Mock các dependencies để hook chạy mượt
const mockSetResult = vi.fn();
const mockSetPaymentSubmitting = vi.fn();
const mockSetPaymentError = vi.fn();

// Mock store
vi.mock('@/store/useBookingStore', () => ({
  useBookingStore: () => ({
    profileLoaded: true,
    doctors: [{ id: 'doc-1', fullName: 'Dr. Test' }],
    selectedDoctorId: 'doc-1',
    selectedDate: '2026-04-10',
    selectedSession: 'morning',
    selectedSlotId: 'slot-1',
    slots: [],
    fullName: 'Test User',
    symptoms: 'Đau đầu',
    bookForSelf: true,
    step: 3,
    setPaymentSubmitting: mockSetPaymentSubmitting,
    setPaymentError: mockSetPaymentError,
    setResult: mockSetResult,
    setLoadingSlots: vi.fn(),
    setSlots: vi.fn(),
  }),
}));

// Mock auth store
vi.mock('@/store/useAuthStore', () => ({
  useAuthStore: () => ({
    user: { id: 'user-1' },
  }),
}));

// Mock APIs
const mockCreateAppointment = vi.fn().mockResolvedValue({
  data: { id: 'appt-123' }
});

const mockCreatePaymentUrl = vi.fn().mockResolvedValue({
  success: true,
  // Giả lập backend đã fix (trả string thuần)
  paymentUrl: 'https://sandbox.vnpayment.vn/vpcpay.html?vnp_Amount=5000000',
});

vi.mock('@/services/appointment.service', () => ({
  appointmentApi: {
    create: (...args: any[]) => mockCreateAppointment(...args)
  }
}));

vi.mock('@/services/payment.service', () => ({
  paymentApi: {
    createPaymentUrl: (...args: any[]) => mockCreatePaymentUrl(...args)
  }
}));

// Mock window.location
const mockLocation = { href: '' };
Object.defineProperty(window, 'location', {
  value: mockLocation,
  writable: true,
});

import { useBooking } from '../useBooking';

describe('useBooking - handlePayment redirect', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockLocation.href = '';
  });

  it('xử lý redirect đúng khi backend trả về chuỗi trực tiếp (sau khi fix)', async () => {
    mockCreatePaymentUrl.mockResolvedValueOnce({
      success: true,
      paymentUrl: 'https://sandbox.vnpayment.vn/vpcpay.html?clean=string',
    });

    const { result } = renderHook(() => useBooking());

    await act(async () => {
      await result.current.handlePayment();
    });

    expect(mockCreateAppointment).toHaveBeenCalled();
    expect(mockCreatePaymentUrl).toHaveBeenCalledWith({
      appointmentId: 'appt-123',
      amount: 50000,
    });
    
    // Redirect thành công sang đúng URL string
    expect(mockLocation.href).toBe('https://sandbox.vnpayment.vn/vpcpay.html?clean=string');
  });

  it('xử lý redirect đúng phòng thủ khi backend trả về object (trước khi fix - double nested)', async () => {
    mockCreatePaymentUrl.mockResolvedValueOnce({
      success: true,
      // Double nested format
      paymentUrl: { paymentUrl: 'https://sandbox.vnpayment.vn/vpcpay.html?nested=true' } as any,
    });

    const { result } = renderHook(() => useBooking());

    await act(async () => {
      await result.current.handlePayment();
    });

    // Unwrapping phải hoạt động
    expect(mockLocation.href).toBe('https://sandbox.vnpayment.vn/vpcpay.html?nested=true');
  });

  it('ném lỗi và hiển thị error text khi URL bị rỗng/thiếu từ server', async () => {
    mockCreatePaymentUrl.mockResolvedValueOnce({
      success: true,
      paymentUrl: null as any,
    });

    const { result } = renderHook(() => useBooking());

    await act(async () => {
      await result.current.handlePayment();
    });

    // Bắt lỗi rỗng
    expect(mockLocation.href).toBe('');
    expect(mockSetPaymentError).toHaveBeenCalledWith('Thanh toán thất bại. Vui lòng thử lại.');
  });
});
