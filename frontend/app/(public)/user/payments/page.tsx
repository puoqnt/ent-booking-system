import { CreditCard } from "lucide-react";

export default function UserPaymentsPage() {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="px-6 py-5 border-b border-gray-100 flex items-center gap-3">
        <div className="p-2 bg-amber-100 text-amber-600 rounded-lg">
          <CreditCard size={20} />
        </div>
        <h1 className="text-xl font-bold text-slate-800">Lịch sử thanh toán</h1>
      </div>
      <div className="p-6">
        <p className="text-slate-500">Tra cứu danh sách các hóa đơn dịch vụ y tế đã thanh toán qua hệ thống.</p>
        {/* TODO: Add invoices view */}
      </div>
    </div>
  );
}
