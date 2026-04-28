CREATE TABLE IF NOT EXISTS "session_configs" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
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
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "session_configs_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "session_configs_session_key" ON "session_configs"("session");

-- Seed dữ liệu mặc định (morning + afternoon)
INSERT INTO "session_configs" ("id", "session", "label", "startHour", "startMinute", "endHour", "endMinute", "slotDuration", "isActive", "displayOrder", "createdAt", "updatedAt")
VALUES
  (gen_random_uuid(), 'morning',   'Buổi Sáng',  8,  0, 12, 0, 30, true, 0, NOW(), NOW()),
  (gen_random_uuid(), 'afternoon', 'Buổi Chiều', 14, 0, 18, 0, 30, true, 1, NOW(), NOW()),
  (gen_random_uuid(), 'evening',   'Buổi Tối',   18, 0, 21, 0, 30, false, 2, NOW(), NOW())
ON CONFLICT ("session") DO NOTHING;
