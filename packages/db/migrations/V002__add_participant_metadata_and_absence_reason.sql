-- Tracks whether an excused absence was due to a business or personal conflict.
-- The real data distinguishes these; NULL is valid for unexcused absences.
DO $$ BEGIN
  CREATE TYPE absence_reason AS ENUM ('business_conflict', 'personal_conflict');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

ALTER TABLE attendance_records
  ADD COLUMN IF NOT EXISTS absence_reason absence_reason;

-- Additional participant metadata present in the source spreadsheet.
ALTER TABLE participants
  ADD COLUMN IF NOT EXISTS external_id TEXT,
  ADD COLUMN IF NOT EXISTS role        TEXT,
  ADD COLUMN IF NOT EXISTS location    TEXT,
  ADD COLUMN IF NOT EXISTS timezone    TEXT,
  ADD COLUMN IF NOT EXISTS department  TEXT;
