/*
  Warnings:

  - You are about to drop the column `username` on the `users` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[appointmentCode]` on the table `appointments` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[patientCode]` on the table `patients` will be added. If there are existing duplicate values, this will fail.
  - Made the column `phone` on table `patients` required. This step will fail if there are existing NULL values in that column.

*/
-- CreateEnum
CREATE TYPE "AppointmentSource" AS ENUM ('online', 'phone', 'walk_in', 'referral');

-- CreateEnum
CREATE TYPE "BookingType" AS ENUM ('new_patient', 'follow_up', 'emergency');

-- CreateEnum
CREATE TYPE "PaymentStatus" AS ENUM ('pending', 'paid', 'failed', 'expired', 'refunded', 'waived');

-- CreateEnum
CREATE TYPE "PaymentMethod" AS ENUM ('vnpay', 'cash', 'bank_transfer', 'momo', 'zalopay');

-- CreateEnum
CREATE TYPE "PatientStatus" AS ENUM ('active', 'inactive', 'blacklisted');

-- CreateEnum
CREATE TYPE "SmsStatus" AS ENUM ('pending', 'sent', 'failed', 'delivered');

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "NotificationType" ADD VALUE 'payment_pending';
ALTER TYPE "NotificationType" ADD VALUE 'payment_success';
ALTER TYPE "NotificationType" ADD VALUE 'payment_failed';
ALTER TYPE "NotificationType" ADD VALUE 'payment_refunded';

-- DropIndex
DROP INDEX "users_username_key";

-- AlterTable
ALTER TABLE "appointments" ADD COLUMN     "appointmentCode" VARCHAR(20),
ADD COLUMN     "bookingType" "BookingType" NOT NULL DEFAULT 'new_patient',
ADD COLUMN     "source" "AppointmentSource" NOT NULL DEFAULT 'online';

-- AlterTable
ALTER TABLE "medical_records" ADD COLUMN     "endoscopyResult" TEXT,
ADD COLUMN     "entSymptoms" TEXT,
ADD COLUMN     "hearingTestResult" TEXT;

-- AlterTable
ALTER TABLE "patients" ADD COLUMN     "allergyHistory" TEXT,
ADD COLUMN     "bloodType" VARCHAR(5),
ADD COLUMN     "chronicDiseases" TEXT,
ADD COLUMN     "consentDate" TIMESTAMP(3),
ADD COLUMN     "currentMedications" TEXT,
ADD COLUMN     "entSymptoms" TEXT,
ADD COLUMN     "firstVisitDate" DATE,
ADD COLUMN     "gdprConsent" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "guardianIdCard" VARCHAR(20),
ADD COLUMN     "guardianName" VARCHAR(150),
ADD COLUMN     "guardianPhone" VARCHAR(20),
ADD COLUMN     "guardianRelationship" VARCHAR(50),
ADD COLUMN     "hasHearingAid" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "idCardNumber" VARCHAR(20),
ADD COLUMN     "insuranceExpiry" DATE,
ADD COLUMN     "internalNotes" TEXT,
ADD COLUMN     "lastVisitDate" DATE,
ADD COLUMN     "patientCode" VARCHAR(20),
ADD COLUMN     "phoneSecondary" VARCHAR(20),
ADD COLUMN     "previousEntTreatment" TEXT,
ADD COLUMN     "source" "AppointmentSource" NOT NULL DEFAULT 'online',
ADD COLUMN     "status" "PatientStatus" NOT NULL DEFAULT 'active',
ADD COLUMN     "totalVisits" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "zaloId" VARCHAR(50),
ALTER COLUMN "phone" SET NOT NULL;

-- AlterTable
ALTER TABLE "staffs" ADD COLUMN     "deletedAt" TIMESTAMP(3),
ADD COLUMN     "position" VARCHAR(100);

-- AlterTable
ALTER TABLE "users" DROP COLUMN "username";

-- CreateTable
CREATE TABLE "sms_logs" (
    "id" UUID NOT NULL,
    "phone" VARCHAR(20) NOT NULL,
    "message" TEXT NOT NULL,
    "status" "SmsStatus" NOT NULL DEFAULT 'pending',
    "provider" VARCHAR(50),
    "referenceId" VARCHAR(100),
    "paymentId" UUID,
    "sentAt" TIMESTAMP(3),
    "deliveredAt" TIMESTAMP(3),
    "errorMessage" TEXT,
    "retryCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "sms_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payments" (
    "id" UUID NOT NULL,
    "appointmentId" UUID NOT NULL,
    "amount" INTEGER NOT NULL,
    "method" "PaymentMethod" NOT NULL DEFAULT 'vnpay',
    "status" "PaymentStatus" NOT NULL DEFAULT 'pending',
    "vnpTxnRef" VARCHAR(50),
    "vnpTransactionNo" VARCHAR(50),
    "vnpBankCode" VARCHAR(20),
    "vnpPayDate" TIMESTAMP(3),
    "vnpResponseCode" VARCHAR(5),
    "paymentUrl" TEXT,
    "expiredAt" TIMESTAMP(3),
    "refundedAt" TIMESTAMP(3),
    "refundedById" UUID,
    "refundReason" TEXT,
    "refundAmount" INTEGER,
    "receivedById" UUID,
    "receivedAt" TIMESTAMP(3),
    "referenceNote" VARCHAR(255),
    "smsSentAt" TIMESTAMP(3),
    "smsSentTo" VARCHAR(20),
    "smsRetryCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "payments_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "payments_appointmentId_key" ON "payments"("appointmentId");

-- CreateIndex
CREATE UNIQUE INDEX "payments_vnpTxnRef_key" ON "payments"("vnpTxnRef");

-- CreateIndex
CREATE UNIQUE INDEX "appointments_appointmentCode_key" ON "appointments"("appointmentCode");

-- CreateIndex
CREATE UNIQUE INDEX "patients_patientCode_key" ON "patients"("patientCode");

-- AddForeignKey
ALTER TABLE "payments" ADD CONSTRAINT "payments_appointmentId_fkey" FOREIGN KEY ("appointmentId") REFERENCES "appointments"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
