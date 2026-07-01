-- Cohort Health Schema

DO $$ BEGIN CREATE TYPE cohort_format      AS ENUM ('coach_led', 'peer_led');                         EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE participant_status AS ENUM ('active', 'inactive', 'left_company');             EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE session_status     AS ENUM ('scheduled', 'completed', 'cancelled');            EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE attendance_status  AS ENUM ('attended', 'partially_attended', 'absent');       EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE absence_type       AS ENUM ('excused', 'unexcused');                           EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE survey_phase       AS ENUM ('midpoint', 'endpoint');                           EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE IF NOT EXISTS coaches (
  id         UUID        PRIMARY KEY,
  name       TEXT        NOT NULL,
  email      TEXT        NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS cohorts (
  id         UUID          PRIMARY KEY,
  name       TEXT          NOT NULL,
  format     cohort_format NOT NULL,
  started_at DATE,
  ended_at   DATE,
  created_at TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS cohort_groups (
  id         UUID        PRIMARY KEY,
  cohort_id  UUID        NOT NULL REFERENCES cohorts(id),
  coach_id   UUID        REFERENCES coaches(id),
  name       TEXT        NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS participants (
  id         UUID               PRIMARY KEY,
  cohort_id  UUID               NOT NULL REFERENCES cohorts(id),
  group_id   UUID               NOT NULL REFERENCES cohort_groups(id),
  name       TEXT               NOT NULL,
  email      TEXT               NOT NULL,
  status     participant_status NOT NULL DEFAULT 'active',
  joined_at  DATE,
  left_at    DATE,
  created_at TIMESTAMPTZ        NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sessions (
  id             UUID           PRIMARY KEY,
  cohort_id      UUID           NOT NULL REFERENCES cohorts(id),
  group_id       UUID           NOT NULL REFERENCES cohort_groups(id),
  session_number INT            NOT NULL,
  status         session_status NOT NULL DEFAULT 'scheduled',
  scheduled_at   TIMESTAMPTZ    NOT NULL,
  created_at     TIMESTAMPTZ    NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS attendance_records (
  id             UUID              PRIMARY KEY,
  session_id     UUID              NOT NULL REFERENCES sessions(id),
  participant_id UUID              NOT NULL REFERENCES participants(id),
  status         attendance_status NOT NULL,
  absence_type   absence_type,
  notes          TEXT,
  created_at     TIMESTAMPTZ       NOT NULL DEFAULT NOW(),
  UNIQUE(session_id, participant_id),
  CONSTRAINT absence_type_only_when_absent
    CHECK (
      (status = 'absent'  AND absence_type IS NOT NULL)
      OR (status != 'absent' AND absence_type IS NULL)
    )
);

CREATE TABLE IF NOT EXISTS participant_surveys (
  id             UUID         PRIMARY KEY,
  participant_id UUID         NOT NULL REFERENCES participants(id),
  cohort_id      UUID         NOT NULL REFERENCES cohorts(id),
  phase          survey_phase NOT NULL,
  score          NUMERIC(3,1) NOT NULL CHECK (score >= 1 AND score <= 5),
  response_text  TEXT,
  submitted_at   TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  UNIQUE(participant_id, phase)
);

CREATE TABLE IF NOT EXISTS coach_surveys (
  id           UUID         PRIMARY KEY,
  coach_id     UUID         NOT NULL REFERENCES coaches(id),
  group_id     UUID         NOT NULL REFERENCES cohort_groups(id),
  cohort_id    UUID         NOT NULL REFERENCES cohorts(id),
  phase        survey_phase NOT NULL,
  score        NUMERIC(3,1) NOT NULL CHECK (score >= 1 AND score <= 5),
  response_text TEXT,
  submitted_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  UNIQUE(coach_id, group_id, phase)
);
