/*
  Warnings:

  - The values [checked_in,no_show] on the enum `AppointmentStatus` will be removed. If these variants are still used in the database, this will fail.
  - The values [momo,zalopay] on the enum `PaymentMethod` will be removed. If these variants are still used in the database, this will fail.
  - The values [paid,expired,refunded,waived] on the enum `PaymentStatus` will be removed. If these variants are still used in the database, this will fail.
  - You are about to drop the column `entSymptoms` on the `medical_records` table. All the data in the column will be lost.
  - You are about to drop the column `followUpDate` on the `medical_records` table. All the data in the column will be lost.
  - You are about to drop the column `hearingTestResult` on the `medical_records` table. All the data in the column will be lost.
  - You are about to drop the column `prescription` on the `medical_records` table. All the data in the column will be lost.
  - You are about to drop the column `allergyHistory` on the `patients` table. All the data in the column will be lost.
  - You are about to drop the column `bloodType` on the `patients` table. All the data in the column will be lost.
  - You are about to drop the column `chronicDiseases` on the `patients` table. All the data in the column will be lost.
  - You are about to drop the column `consentDate` on the `patients` table. All the data in the column will be lost.
  - You are about to drop the column `currentMedications` on the `patients` table. All the data in the column will be lost.
  - You are about to drop the column `entSymptoms` on the `patients` table. All the data in the column will be lost.
  - You are about to drop the column `firstVisitDate` on the `patients` table. All the data in the column will be lost.
  - You are about to drop the column `gdprConsent` on the `patients` table. All the data in the column will be lost.
  - You are about to drop the column `guardianIdCard` on the `patients` table. All the data in the column will be lost.
  - You are about to drop the column `hasHearingAid` on the `patients` table. All the data in the column will be lost.
  - You are about to drop the column `healthNotes` on the `patients` table. All the data in the column will be lost.
  - You are about to drop the column `internalNotes` on the `patients` table. All the data in the column will be lost.
  - You are about to drop the column `lastVisitDate` on the `patients` table. All the data in the column will be lost.
  - You are about to drop the column `phoneSecondary` on the `patients` table. All the data in the column will be lost.
  - You are about to drop the column `totalVisits` on the `patients` table. All the data in the column will be lost.
  - You are about to drop the column `zaloId` on the `patients` table. All the data in the column will be lost.
  - You are about to drop the column `receivedAt` on the `payments` table. All the data in the column will be lost.
  - You are about to drop the column `receivedById` on the `payments` table. All the data in the column will be lost.
  - You are about to drop the column `referenceNote` on the `payments` table. All the data in the column will be lost.
  - You are about to drop the column `smsRetryCount` on the `payments` table. All the data in the column will be lost.
  - You are about to drop the column `smsSentAt` on the `payments` table. All the data in the column will be lost.
  - You are about to drop the column `smsSentTo` on the `payments` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[doctorId,slotDate,startTime]` on the table `time_slots` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `chiefComplaint` to the `medical_records` table without a default value. This is not possible if the table is not empty.
  - Added the required column `doctorId` to the `medical_records` table without a default value. This is not possible if the table is not empty.
  - Added the required column `patientId` to the `medical_records` table without a default value. This is not possible if the table is not empty.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "AppointmentStatus_new" AS ENUM ('pending', 'confirmed', 'waiting', 'in_progress', 'examined', 'completed', 'cancelled');
ALTER TABLE "public"."appointments" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "appointments" ALTER COLUMN "status" TYPE "AppointmentStatus_new" USING ("status"::text::"AppointmentStatus_new");
ALTER TYPE "AppointmentStatus" RENAME TO "AppointmentStatus_old";
ALTER TYPE "AppointmentStatus_new" RENAME TO "AppointmentStatus";
DROP TYPE "public"."AppointmentStatus_old";
ALTER TABLE "appointments" ALTER COLUMN "status" SET DEFAULT 'pending';
COMMIT;

-- AlterEnum
BEGIN;
CREATE TYPE "PaymentMethod_new" AS ENUM ('vnpay', 'cash', 'bank_transfer');
ALTER TABLE "public"."payments" ALTER COLUMN "method" DROP DEFAULT;
ALTER TABLE "payments" ALTER COLUMN "method" TYPE "PaymentMethod_new" USING ("method"::text::"PaymentMethod_new");
ALTER TYPE "PaymentMethod" RENAME TO "PaymentMethod_old";
ALTER TYPE "PaymentMethod_new" RENAME TO "PaymentMethod";
DROP TYPE "public"."PaymentMethod_old";
ALTER TABLE "payments" ALTER COLUMN "method" SET DEFAULT 'vnpay';
COMMIT;

-- AlterEnum
BEGIN;
CREATE TYPE "PaymentStatus_new" AS ENUM ('pending', 'success', 'failed');
ALTER TABLE "public"."payments" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "payments" ALTER COLUMN "status" TYPE "PaymentStatus_new" USING ("status"::text::"PaymentStatus_new");
ALTER TYPE "PaymentStatus" RENAME TO "PaymentStatus_old";
ALTER TYPE "PaymentStatus_new" RENAME TO "PaymentStatus";
DROP TYPE "public"."PaymentStatus_old";
ALTER TABLE "payments" ALTER COLUMN "status" SET DEFAULT 'pending';
COMMIT;

-- AlterTable
ALTER TABLE "appointments" ADD COLUMN     "bookedById" UUID;

-- AlterTable
ALTER TABLE "medical_records" DROP COLUMN "entSymptoms",
DROP COLUMN "followUpDate",
DROP COLUMN "hearingTestResult",
DROP COLUMN "prescription",
ADD COLUMN     "chiefComplaint" TEXT NOT NULL,
ADD COLUMN     "differentialDiagnosis" TEXT,
ADD COLUMN     "diseaseProcess" TEXT,
ADD COLUMN     "doctorId" UUID NOT NULL,
ADD COLUMN     "examEar" TEXT,
ADD COLUMN     "examNose" TEXT,
ADD COLUMN     "examThroat" TEXT,
ADD COLUMN     "familyHistory" TEXT,
ADD COLUMN     "medicalHistory" TEXT,
ADD COLUMN     "patientId" UUID NOT NULL,
ADD COLUMN     "prognosis" TEXT,
ADD COLUMN     "vitalOther" TEXT;

-- AlterTable
ALTER TABLE "patients" DROP COLUMN "allergyHistory",
DROP COLUMN "bloodType",
DROP COLUMN "chronicDiseases",
DROP COLUMN "consentDate",
DROP COLUMN "currentMedications",
DROP COLUMN "entSymptoms",
DROP COLUMN "firstVisitDate",
DROP COLUMN "gdprConsent",
DROP COLUMN "guardianIdCard",
DROP COLUMN "hasHearingAid",
DROP COLUMN "healthNotes",
DROP COLUMN "internalNotes",
DROP COLUMN "lastVisitDate",
DROP COLUMN "phoneSecondary",
DROP COLUMN "totalVisits",
DROP COLUMN "zaloId";

-- AlterTable
ALTER TABLE "payments" DROP COLUMN "receivedAt",
DROP COLUMN "receivedById",
DROP COLUMN "referenceNote",
DROP COLUMN "smsRetryCount",
DROP COLUMN "smsSentAt",
DROP COLUMN "smsSentTo",
ADD COLUMN     "vnpOrderInfo" VARCHAR(255),
ADD COLUMN     "vnpTransactionStatus" VARCHAR(5);

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "passwordChangedAt" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "categories" (
    "id" UUID NOT NULL,
    "categoryCode" VARCHAR(20) NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "medicines" (
    "id" UUID NOT NULL,
    "medicineCode" VARCHAR(20) NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "unit" VARCHAR(50) NOT NULL,
    "usageRoute" VARCHAR(100),
    "description" TEXT,
    "quantity" INTEGER NOT NULL DEFAULT 0,
    "categoryId" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "medicines_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "prescription_items" (
    "id" UUID NOT NULL,
    "medicalRecordId" UUID NOT NULL,
    "medicineId" UUID NOT NULL,
    "quantity" INTEGER NOT NULL,
    "usageRoute" VARCHAR(100),
    "instruction" TEXT,

    CONSTRAINT "prescription_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "session_configs" (
    "id" UUID NOT NULL,
    "session" "SessionType" NOT NULL,
    "label" VARCHAR(50) NOT NULL,
    "startHour" INTEGER NOT NULL,
    "startMinute" INTEGER NOT NULL DEFAULT 0,
    "endHour" INTEGER NOT NULL,
    "endMinute" INTEGER NOT NULL DEFAULT 0,
    "slotDuration" INTEGER NOT NULL DEFAULT 30,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "session_configs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "categories_categoryCode_key" ON "categories"("categoryCode");

-- CreateIndex
CREATE UNIQUE INDEX "medicines_medicineCode_key" ON "medicines"("medicineCode");

-- CreateIndex
CREATE UNIQUE INDEX "session_configs_session_key" ON "session_configs"("session");

-- CreateIndex
CREATE UNIQUE INDEX "time_slots_doctorId_slotDate_startTime_key" ON "time_slots"("doctorId", "slotDate", "startTime");

-- AddForeignKey
ALTER TABLE "appointments" ADD CONSTRAINT "appointments_bookedById_fkey" FOREIGN KEY ("bookedById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "medicines" ADD CONSTRAINT "medicines_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "categories"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "prescription_items" ADD CONSTRAINT "prescription_items_medicalRecordId_fkey" FOREIGN KEY ("medicalRecordId") REFERENCES "medical_records"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "prescription_items" ADD CONSTRAINT "prescription_items_medicineId_fkey" FOREIGN KEY ("medicineId") REFERENCES "medicines"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
