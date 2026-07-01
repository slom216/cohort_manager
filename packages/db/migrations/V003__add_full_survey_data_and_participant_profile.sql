-- Enriches the schema to store all data available in the source Excel spreadsheet.
--
-- participants: captures manager, tenure, and free-text pre-program intake answers.
-- participant_surveys / coach_surveys: raw_responses JSONB stores every question
-- response verbatim; response_text is now populated from the primary open-ended
-- question rather than being left NULL.

ALTER TABLE participants
  ADD COLUMN IF NOT EXISTS manager               TEXT,
  ADD COLUMN IF NOT EXISTS tenure                TEXT,
  ADD COLUMN IF NOT EXISTS pre_program_responses JSONB;

ALTER TABLE participant_surveys
  ADD COLUMN IF NOT EXISTS raw_responses JSONB;

ALTER TABLE coach_surveys
  ADD COLUMN IF NOT EXISTS raw_responses JSONB;
