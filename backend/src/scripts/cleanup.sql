DELETE FROM "time_slots" 
WHERE EXTRACT(DOW FROM "slotDate") = 0
AND "id" NOT IN (SELECT "timeSlotId" FROM "appointments");
