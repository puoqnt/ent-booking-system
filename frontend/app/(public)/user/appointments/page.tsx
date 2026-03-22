import { Calendar } from "lucide-react";

export default function UserAppointmentsPage() {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="px-6 py-5 border-b border-gray-100 flex items-center gap-3">
        <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
          <Calendar size={20} />
        </div>
        <h1 className="text-xl font-bold text-slate-800">Lịch sử khám bệnh</h1>
      </div>
      <div className="p-6">
        <p className="text-slate-500">Danh sách các cuộc hẹn đăng ký khám và trạng thái hiện tại.</p>
        {/* TODO: Fetch and map appointments */}
      </div>
    </div>
  );
}
