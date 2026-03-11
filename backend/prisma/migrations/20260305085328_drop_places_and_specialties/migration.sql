/*
  Warnings:

  - The values [PENDING,CONFIRMED,CHECKED_IN,IN_PROGRESS,COMPLETED,CANCELLED,NO_SHOW] on the enum `AppointmentStatus` will be removed. If these variants are still used in the database, this will fail.
  - The values [PENDING,SENT,FAILED,BOUNCED] on the enum `EmailStatus` will be removed. If these variants are still used in the database, this will fail.
  - The values [MALE,FEMALE,OTHER] on the enum `GenderType` will be removed. If these variants are still used in the database, this will fail.
  - The values [APPOINTMENT_CONFIRMED,APPOINTMENT_REMINDER,APPOINTMENT_CANCELLED,MEDICAL_RECORD_READY,ACCOUNT_VERIFIED,REVIEW_REQUEST] on the enum `NotificationType` will be removed. If these variants are still used in the database, this will fail.
  - The values [PENDING,SENT,FAILED] on the enum `ReminderStatus` will be removed. If these variants are still used in the database, this will fail.
  - The values [SMS,EMAIL,PUSH] on the enum `ReminderType` will be removed. If these variants are still used in the database, this will fail.
  - The values [MORNING,AFTERNOON,EVENING] on the enum `SessionType` will be removed. If these variants are still used in the database, this will fail.
  - The values [AVAILABLE,BOOKED,BLOCKED,EXPIRED] on the enum `SlotStatus` will be removed. If these variants are still used in the database, this will fail.
  - You are about to drop the `places` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `specialties` table. If the table is not empty, all the data it contains will be lost.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "AppointmentStatus_new" AS ENUM ('pending', 'confirmed', 'checked_in', 'in_progress', 'completed', 'cancelled', 'no_show');
ALTER TABLE "public"."appointments" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "appointments" ALTER COLUMN "status" TYPE "AppointmentStatus_new" USING ("status"::text::"AppointmentStatus_new");
ALTER TYPE "AppointmentStatus" RENAME TO "AppointmentStatus_old";
ALTER TYPE "AppointmentStatus_new" RENAME TO "AppointmentStatus";
DROP TYPE "public"."AppointmentStatus_old";
ALTER TABLE "appointments" ALTER COLUMN "status" SET DEFAULT 'pending';
COMMIT;

-- AlterEnum
BEGIN;
CREATE TYPE "EmailStatus_new" AS ENUM ('pending', 'sent', 'failed', 'bounced');
ALTER TABLE "public"."email_logs" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "email_logs" ALTER COLUMN "status" TYPE "EmailStatus_new" USING ("status"::text::"EmailStatus_new");
ALTER TYPE "EmailStatus" RENAME TO "EmailStatus_old";
ALTER TYPE "EmailStatus_new" RENAME TO "EmailStatus";
DROP TYPE "public"."EmailStatus_old";
ALTER TABLE "email_logs" ALTER COLUMN "status" SET DEFAULT 'pending';
COMMIT;

-- AlterEnum
BEGIN;
CREATE TYPE "GenderType_new" AS ENUM ('male', 'female', 'other');
ALTER TABLE "doctors" ALTER COLUMN "gender" TYPE "GenderType_new" USING ("gender"::text::"GenderType_new");
ALTER TABLE "patients" ALTER COLUMN "gender" TYPE "GenderType_new" USING ("gender"::text::"GenderType_new");
ALTER TYPE "GenderType" RENAME TO "GenderType_old";
ALTER TYPE "GenderType_new" RENAME TO "GenderType";
DROP TYPE "public"."GenderType_old";
COMMIT;

-- AlterEnum
BEGIN;
CREATE TYPE "NotificationType_new" AS ENUM ('appointment_confirmed', 'appointment_reminder', 'appointment_cancelled', 'medical_record_ready', 'account_verified', 'review_request');
ALTER TABLE "notifications" ALTER COLUMN "type" TYPE "NotificationType_new" USING ("type"::text::"NotificationType_new");
ALTER TYPE "NotificationType" RENAME TO "NotificationType_old";
ALTER TYPE "NotificationType_new" RENAME TO "NotificationType";
DROP TYPE "public"."NotificationType_old";
COMMIT;

-- AlterEnum
BEGIN;
CREATE TYPE "ReminderStatus_new" AS ENUM ('pending', 'sent', 'failed');
ALTER TABLE "public"."appointment_reminders" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "appointment_reminders" ALTER COLUMN "status" TYPE "ReminderStatus_new" USING ("status"::text::"ReminderStatus_new");
ALTER TYPE "ReminderStatus" RENAME TO "ReminderStatus_old";
ALTER TYPE "ReminderStatus_new" RENAME TO "ReminderStatus";
DROP TYPE "public"."ReminderStatus_old";
ALTER TABLE "appointment_reminders" ALTER COLUMN "status" SET DEFAULT 'pending';
COMMIT;

-- AlterEnum
BEGIN;
CREATE TYPE "ReminderType_new" AS ENUM ('sms', 'email', 'push');
ALTER TABLE "appointment_reminders" ALTER COLUMN "reminderType" TYPE "ReminderType_new" USING ("reminderType"::text::"ReminderType_new");
ALTER TYPE "ReminderType" RENAME TO "ReminderType_old";
ALTER TYPE "ReminderType_new" RENAME TO "ReminderType";
DROP TYPE "public"."ReminderType_old";
COMMIT;

-- AlterEnum
BEGIN;
CREATE TYPE "SessionType_new" AS ENUM ('morning', 'afternoon', 'evening');
ALTER TABLE "doctor_recurring_schedules" ALTER COLUMN "session" TYPE "SessionType_new" USING ("session"::text::"SessionType_new");
ALTER TABLE "doctor_work_day_exceptions" ALTER COLUMN "session" TYPE "SessionType_new" USING ("session"::text::"SessionType_new");
ALTER TABLE "time_slots" ALTER COLUMN "session" TYPE "SessionType_new" USING ("session"::text::"SessionType_new");
ALTER TYPE "SessionType" RENAME TO "SessionType_old";
ALTER TYPE "SessionType_new" RENAME TO "SessionType";
DROP TYPE "public"."SessionType_old";
COMMIT;

-- AlterEnum
BEGIN;
CREATE TYPE "SlotStatus_new" AS ENUM ('available', 'booked', 'blocked', 'expired');
ALTER TABLE "public"."time_slots" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "time_slots" ALTER COLUMN "status" TYPE "SlotStatus_new" USING ("status"::text::"SlotStatus_new");
ALTER TYPE "SlotStatus" RENAME TO "SlotStatus_old";
ALTER TYPE "SlotStatus_new" RENAME TO "SlotStatus";
DROP TYPE "public"."SlotStatus_old";
ALTER TABLE "time_slots" ALTER COLUMN "status" SET DEFAULT 'available';
COMMIT;

-- DropForeignKey
ALTER TABLE "appointments" DROP CONSTRAINT "appointments_placeId_fkey";

-- DropForeignKey
ALTER TABLE "doctors" DROP CONSTRAINT "doctors_placeId_fkey";

-- DropForeignKey
ALTER TABLE "doctors" DROP CONSTRAINT "doctors_specialtyId_fkey";

-- AlterTable
ALTER TABLE "appointment_reminders" ALTER COLUMN "status" SET DEFAULT 'pending';

-- AlterTable
ALTER TABLE "appointments" ALTER COLUMN "status" SET DEFAULT 'pending';

-- AlterTable
ALTER TABLE "email_logs" ALTER COLUMN "status" SET DEFAULT 'pending';

-- AlterTable
ALTER TABLE "time_slots" ALTER COLUMN "status" SET DEFAULT 'available';

-- DropTable
DROP TABLE "places";

-- DropTable
DROP TABLE "specialties";
