import { Calendar, Clock, TrendingUp, Users } from "lucide-react";

function AdminDashboard() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">
          Dashboard - Phòng Khám Tai Mũi Họng
        </h1>
        <p className="text-gray-600">
          Chào mừng trở lại! Đây là tổng quan hoạt động hôm nay.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <Calendar className="w-6 h-6 text-blue-600" />
            </div>
            <span className="text-green-600 text-sm font-semibold">+12%</span>
          </div>
          <h3 className="text-gray-600 text-sm font-medium mb-1">
            Lịch hẹn hôm nay
          </h3>
          <p className="text-3xl font-bold text-gray-800">24</p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
              <Users className="w-6 h-6 text-green-600" />
            </div>
            <span className="text-green-600 text-sm font-semibold">+8%</span>
          </div>
          <h3 className="text-gray-600 text-sm font-medium mb-1">
            Bệnh nhân mới
          </h3>
          <p className="text-3xl font-bold text-gray-800">156</p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-purple-600" />
            </div>
            <span className="text-green-600 text-sm font-semibold">+15%</span>
          </div>
          <h3 className="text-gray-600 text-sm font-medium mb-1">
            Doanh thu tháng
          </h3>
          <p className="text-3xl font-bold text-gray-800">85M</p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
              <Clock className="w-6 h-6 text-orange-600" />
            </div>
            <span className="text-red-600 text-sm font-semibold">-5%</span>
          </div>
          <h3 className="text-gray-600 text-sm font-medium mb-1">
            Thời gian chờ TB
          </h3>
          <p className="text-3xl font-bold text-gray-800">15p</p>
        </div>
      </div>

      {/* Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
          <h2 className="text-xl font-bold text-gray-800 mb-4">
            Lịch hẹn gần đây
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">
                    Bệnh nhân
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">
                    Thời gian
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">
                    Trạng thái
                  </th>
                </tr>
              </thead>
              <tbody>
                {[
                  { name: "Nguyễn Văn A", time: "09:00", status: "Đã đến" },
                  { name: "Trần Thị B", time: "10:30", status: "Đang chờ" },
                  { name: "Lê Văn C", time: "14:00", status: "Đã hẹn" },
                  { name: "Phạm Thị D", time: "15:30", status: "Đã hẹn" },
                ].map((appointment, index) => (
                  <tr
                    key={index}
                    className="border-b border-gray-100 hover:bg-gray-50"
                  >
                    <td className="py-3 px-4 text-sm text-gray-700">
                      {appointment.name}
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-600">
                      {appointment.time}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                          appointment.status === "Đã đến"
                            ? "bg-green-100 text-green-700"
                            : appointment.status === "Đang chờ"
                              ? "bg-yellow-100 text-yellow-700"
                              : "bg-blue-100 text-blue-700"
                        }`}
                      >
                        {appointment.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
          <h2 className="text-xl font-bold text-gray-800 mb-4">
            Bác sĩ trực hôm nay
          </h2>
          <div className="space-y-4">
            {[
              {
                name: "BS. Nguyễn Văn An",
                specialty: "Tai mũi họng",
                patients: 12,
              },
              {
                name: "BS. Trần Thị Bình",
                specialty: "Tai mũi họng",
                patients: 8,
              },
              {
                name: "BS. Lê Văn Cường",
                specialty: "Phẫu thuật TMH",
                patients: 5,
              },
            ].map((doctor, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-linear-to-br from-blue-500 to-cyan-500 rounded-full flex items-center justify-center text-white font-bold text-lg">
                    {doctor.name.charAt(4)}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800">{doctor.name}</p>
                    <p className="text-sm text-gray-600">{doctor.specialty}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-blue-600">
                    {doctor.patients}
                  </p>
                  <p className="text-xs text-gray-500">bệnh nhân</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
