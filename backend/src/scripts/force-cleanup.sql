-- Xóa các lịch hẹn liên quan đến ngày 26/04/2026
DELETE FROM "appointments" 
WHERE "timeSlotId" IN (SELECT "id" FROM "time_slots" WHERE "slotDate" = '2026-04-26');

-- Xóa các khung giờ ngày 26/04/2026
DELETE FROM "time_slots" WHERE "slotDate" = '2026-04-26';
