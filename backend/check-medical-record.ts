const { PrismaClient } = require("./prisma/generated/prisma/client");

const prisma = new PrismaClient();

async function main() {
  console.log("--- DIAGNOSTIC START ---");
  
  try {
    // 1. Check Appointment relation
    const appt = await prisma.appointment.findFirst({
      include: { timeSlot: true }
    });
    
    if (appt) {
      console.log("✅ Found Appointment:", appt.id);
      console.log("✅ timeSlot exists:", !!appt.timeSlot);
      if (appt.timeSlot) {
        console.log("✅ doctorId in timeSlot:", appt.timeSlot.doctorId);
      } else {
        console.error("❌ timeSlot is NULL even with include!");
      }
    } else {
      console.log("❓ No appointments found to test.");
    }

    // 2. Check MedicalRecord fields
    const record = await prisma.medicalRecord.findFirst();
    console.log("✅ MedicalRecord table accessible.");
    if (record) {
      console.log("✅ labResults exists in record:", "labResults" in record);
      console.log("✅ chiefComplaint exists in record:", "chiefComplaint" in record);
      console.log("✅ medicalHistory exists in record:", "medicalHistory" in record);
    } else {
      console.log("❓ No medical records found to test fields.");
    }
  } catch (err) {
    console.error("❌ Diagnostic failed with error:", err);
  }

  console.log("--- DIAGNOSTIC END ---");
}

main()
  .catch(e => console.error(e))
  .finally(() => prisma.$disconnect());
