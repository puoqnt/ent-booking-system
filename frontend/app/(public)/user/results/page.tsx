import { FileText } from "lucide-react";

export default function UserResultsPage() {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="px-6 py-5 border-b border-gray-100 flex items-center gap-3">
        <div className="p-2 bg-emerald-100 text-emerald-600 rounded-lg">
          <FileText size={20} />
        </div>
        <h1 className="text-xl font-bold text-slate-800">Kết quả khám bệnh</h1>
      </div>
      <div className="p-6">
        <p className="text-slate-500">Hiển thị hồ sơ bệnh án, đơn thuốc và các kết quả xét nghiệm/nội soi cận lâm sàng.</p>
        {/* TODO: Add medical records view */}
      </div>
    </div>
  );
}
