-- DropIndex
DROP INDEX "patients_phone_dateOfBirth_key";

-- AlterTable
ALTER TABLE "staffs" ALTER COLUMN "userId" DROP NOT NULL;
