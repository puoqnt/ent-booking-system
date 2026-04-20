const fs = require('fs');

// 1. Thêm API vào frontend service
const apiServicePath = 'frontend/services/appointment.service.ts';
let apiCode = fs.readFileSync(apiServicePath, 'utf8');
if (!apiCode.includes('searchForDoctor')) {
  apiCode = apiCode.replace(
    'search: async (params: {',
    'searchForDoctor: async (params: { date?: string; status?: string; phone?: string; sort?: string; }) => {\n    const res = await instance.get("/appointments/doctor/search", { params });\n    return res.data;\n  },\n  startExamForDoctor: async (id: string) => {\n    const res = await instance.patch(`/appointments/doctor/${id}/start`);\n    return res.data;\n  },\n  completeForDoctor: async (id: string) => {\n    const res = await instance.patch(`/appointments/doctor/${id}/complete`);\n    return res.data;\n  },\n\n  search: async (params: {'
  );
  fs.writeFileSync(apiServicePath, apiCode);
}

// 2. Tạo useDoctorBookingDashboard
const hook1Path = 'frontend/hooks/useDoctorBookingDashboard.ts';
const hookAdmin1Path = 'frontend/hooks/useAdminBookingDashboard.ts';
let hook1Code = fs.readFileSync(hookAdmin1Path, 'utf8');
hook1Code = hook1Code.replace(/useAdminBookingDashboard/g, 'useDoctorBookingDashboard');
hook1Code = hook1Code.replace('appointmentApi.search', 'appointmentApi.searchForDoctor');
hook1Code = hook1Code.replace('appointmentApi.confirm', 'appointmentApi.startExamForDoctor'); 
hook1Code = hook1Code.replace(/confirmAppointment/g, 'startExamAppointment');
fs.writeFileSync(hook1Path, hook1Code);

// 3. Tạo useDoctorHistory
const hook2Path = 'frontend/hooks/useDoctorHistory.ts';
const hookAdmin2Path = 'frontend/hooks/useAdminHistory.ts';
let hook2Code = fs.readFileSync(hookAdmin2Path, 'utf8');
hook2Code = hook2Code.replace(/useAdminHistory/g, 'useDoctorHistory');
hook2Code = hook2Code.replace('appointmentApi.search', 'appointmentApi.searchForDoctor');
fs.writeFileSync(hook2Path, hook2Code);

// 4. Update các logic bị thừa filter ở frontend 
const p1 = 'frontend/app/doctor/page.tsx';
let c1 = fs.readFileSync(p1, 'utf8');
c1 = c1.replace(/useAdminBookingDashboard/g, 'useDoctorBookingDashboard');
c1 = c1.replace(/confirmAppointment/g, 'startExamAppointment');
c1 = c1.replace('const filteredAppointments = user?.doctor?.id ? appointments.filter(a => a.timeSlot?.doctor?.id === user?.doctor?.id) : appointments;', '');
c1 = c1.replace(/filteredAppointments/g, 'appointments');
fs.writeFileSync(p1, c1);

const p2 = 'frontend/app/doctor/patients/page.tsx';
let c2 = fs.readFileSync(p2, 'utf8');
c2 = c2.replace(/useAdminHistory/g, 'useDoctorHistory');
c2 = c2.replace('appointments: rawAppointments,', 'appointments,');
c2 = c2.replace('const appointments = user?.doctor?.id ? rawAppointments.filter(a => a.timeSlot?.doctor?.id === user?.doctor?.id) : rawAppointments;', '');
fs.writeFileSync(p2, c2);
