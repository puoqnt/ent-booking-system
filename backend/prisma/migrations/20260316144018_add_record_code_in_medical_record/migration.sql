/*
  Warnings:

  - A unique constraint covering the columns `[recordCode]` on the table `medical_records` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `recordCode` to the `medical_records` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "medical_records" ADD COLUMN     "recordCode" VARCHAR(15) NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "medical_records_recordCode_key" ON "medical_records"("recordCode");
