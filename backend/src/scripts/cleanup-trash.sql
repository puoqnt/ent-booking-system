-- Dọn sạch toàn bộ ca trống từ hôm nay trở đi
DELETE FROM "time_slots" 
WHERE "slotDate" >= '2026-04-20' 
AND "id" NOT IN (SELECT "timeSlotId" FROM "appointments");
