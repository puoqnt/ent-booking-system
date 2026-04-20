import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function cleanup() {
  const appointmentId = "e31fa91b-a28d-452e-8266-2cd71d84ae37";
  const slotId = "28a934c7-5250-4cfb-a0e2-f40ec21d10b5";

  console.log("--- CLEANUP START ---");
  
  try {
    await prisma.$transaction(async (tx) => {
      // 1. Xóa lịch hẹn ma
      const deleted = await tx.appointment.delete({
        where: { id: appointmentId }
      });
      console.log("Deleted Appointment:", deleted.appointmentCode);

      // 2. Trả lại chỗ cho TimeSlot
      const updatedSlot = await tx.timeSlot.update({
        where: { id: slotId },
        data: {
          bookedCount: 0,
          status: "available"
        }
      });
      console.log("Reset TimeSlot:", updatedSlot.id, "Status:", updatedSlot.status);
    });
    
    console.log("Cleanup Success!");
  } catch (error) {
    console.error("Cleanup Error:", error);
  } finally {
    await prisma.$disconnect();
  }
}

cleanup();
