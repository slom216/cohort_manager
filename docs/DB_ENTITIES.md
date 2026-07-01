# Database Entities

Schema lives in `packages/db/migrations/`. Three migrations build the full schema:

| Migration | What it adds |
|-----------|-------------|
| `V001__create_cohort_health_schema.sql` | Core tables and enums |
| `V002__add_participant_metadata_and_absence_reason.sql` | `absence_reason` enum, participant profile columns |
| `V003__add_full_survey_data_and_participant_profile.sql` | `manager`, `tenure`, `pre_program_responses` on participants; `raw_responses` on surveys |

---

## Enums

| Name | Values |
|------|--------|
| `cohort_format` | `coach_led`, `peer_led` |
| `participant_status` | `active`, `inactive`, `left_company` |
| `session_status` | `scheduled`, `completed`, `cancelled` |
| `attendance_status` | `attended`, `partially_attended`, `absent` |
| `absence_type` | `excused`, `unexcused` |
| `absence_reason` | `business_conflict`, `personal_conflict` |
| `survey_phase` | `midpoint`, `endpoint` |

---

## Tables

### `coaches`

Facilitators who are assigned to one or more groups.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `UUID` | PK | Unique identifier |
| `name` | `TEXT` | NOT NULL | Display name |
| `email` | `TEXT` | NOT NULL, UNIQUE | Contact email |
| `created_at` | `TIMESTAMPTZ` | NOT NULL, default `NOW()` | Row creation timestamp |

**Seed data:** 2 coaches (`Coach 1`, `Coach 2`).

---

### `cohorts`

A program cohort — a named group of participants progressing through a coaching program together.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `UUID` | PK | Unique identifier |
| `name` | `TEXT` | NOT NULL | Display name (e.g. `Q1 2025 Leadership Cohort`) |
| `format` | `cohort_format` | NOT NULL | `coach_led` or `peer_led` |
| `started_at` | `DATE` | nullable | Date of the first session |
| `ended_at` | `DATE` | nullable | Date of the last session |
| `created_at` | `TIMESTAMPTZ` | NOT NULL, default `NOW()` | Row creation timestamp |

**Seed data:** 1 cohort with ID `11111111-1111-1111-1111-111111111111`.

---

### `cohort_groups`

A sub-group within a cohort. Each group has its own sessions and an optional assigned coach.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `UUID` | PK | Unique identifier |
| `cohort_id` | `UUID` | NOT NULL, FK → `cohorts.id` | Parent cohort |
| `coach_id` | `UUID` | nullable, FK → `coaches.id` | Assigned coach (null for peer-led or unassigned) |
| `name` | `TEXT` | NOT NULL | Display name (e.g. `Client25-01`) |
| `created_at` | `TIMESTAMPTZ` | NOT NULL, default `NOW()` | Row creation timestamp |

**Seed data:** 3 groups (`Client25-01`, `Client25-02`, `Client25-03`).

---

### `participants`

An individual enrolled in a cohort and assigned to a group.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `UUID` | PK | Unique identifier |
| `cohort_id` | `UUID` | NOT NULL, FK → `cohorts.id` | Cohort they belong to |
| `group_id` | `UUID` | NOT NULL, FK → `cohort_groups.id` | Group they belong to |
| `name` | `TEXT` | NOT NULL | Full name |
| `email` | `TEXT` | NOT NULL | Contact email |
| `status` | `participant_status` | NOT NULL, default `active` | `active`, `inactive`, or `left_company` |
| `joined_at` | `DATE` | nullable | Date they joined; sessions before this date are excluded from their attendance window |
| `left_at` | `DATE` | nullable | Date they departed; sessions after this date are excluded from their attendance window |
| `external_id` | `TEXT` | nullable | Source-system record ID (from the import spreadsheet) |
| `role` | `TEXT` | nullable | Job role (e.g. `Software/Solution Engineer`) |
| `location` | `TEXT` | nullable | Office location |
| `timezone` | `TEXT` | nullable | Timezone abbreviation (e.g. `ET`, `EEST`) |
| `department` | `TEXT` | nullable | Department or platform |
| `manager` | `TEXT` | nullable | Manager name |
| `tenure` | `TEXT` | nullable | Years of tenure at time of enrollment |
| `pre_program_responses` | `JSONB` | nullable | Free-text intake survey answers |
| `created_at` | `TIMESTAMPTZ` | NOT NULL, default `NOW()` | Row creation timestamp |

**Seed data:** 22 participants. Notable statuses:
- 1 participant with `left_company` (departed 2025-02-17, excluded from risk evaluation)
- 1 participant with `inactive` (visible for historical context, included in risk evaluation)
- 20 participants with `active`

---

### `sessions`

A single coaching session for a group.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `UUID` | PK | Unique identifier |
| `cohort_id` | `UUID` | NOT NULL, FK → `cohorts.id` | Parent cohort |
| `group_id` | `UUID` | NOT NULL, FK → `cohort_groups.id` | Group this session belongs to |
| `session_number` | `INT` | NOT NULL | 1-based sequence number within the group |
| `status` | `session_status` | NOT NULL, default `scheduled` | `scheduled`, `completed`, or `cancelled` |
| `scheduled_at` | `TIMESTAMPTZ` | NOT NULL | When the session was/is scheduled |
| `created_at` | `TIMESTAMPTZ` | NOT NULL, default `NOW()` | Row creation timestamp |

**Seed data:** 8 sessions per group (24 total), all `completed`.

---

### `attendance_records`

One record per participant per session. Absent records carry an `absence_type` and optionally an `absence_reason`.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `UUID` | PK | Unique identifier |
| `session_id` | `UUID` | NOT NULL, FK → `sessions.id` | The session |
| `participant_id` | `UUID` | NOT NULL, FK → `participants.id` | The participant |
| `status` | `attendance_status` | NOT NULL | `attended`, `partially_attended`, or `absent` |
| `absence_type` | `absence_type` | nullable | `excused` or `unexcused`; required when `status = 'absent'`, must be NULL otherwise |
| `absence_reason` | `absence_reason` | nullable | `business_conflict` or `personal_conflict`; optional extra detail for excused absences |
| `notes` | `TEXT` | nullable | Free-text notes |
| `created_at` | `TIMESTAMPTZ` | NOT NULL, default `NOW()` | Row creation timestamp |

**Constraints:**
- `UNIQUE(session_id, participant_id)` — one record per participant per session
- `absence_type_only_when_absent` CHECK — `absence_type` must be non-null iff `status = 'absent'`

**Attendance weighting (used in risk calculations):**

| Status | Weight |
|--------|--------|
| `attended` | 1.0 |
| `partially_attended` | 0.5 |
| `absent` (either type) | 0.0 |
| Cancelled session | Excluded from denominator |
| Session outside participant's active window | Excluded from denominator |

---

### `participant_surveys`

Midpoint and endpoint survey scores submitted by each participant.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `UUID` | PK | Unique identifier |
| `participant_id` | `UUID` | NOT NULL, FK → `participants.id` | The participant |
| `cohort_id` | `UUID` | NOT NULL, FK → `cohorts.id` | The cohort |
| `phase` | `survey_phase` | NOT NULL | `midpoint` or `endpoint` |
| `score` | `NUMERIC(3,1)` | NOT NULL, 1–5 | Numeric satisfaction/experience score |
| `response_text` | `TEXT` | nullable | Primary qualitative open-ended response |
| `raw_responses` | `JSONB` | nullable | All question responses verbatim from the source spreadsheet |
| `submitted_at` | `TIMESTAMPTZ` | NOT NULL, default `NOW()` | Submission timestamp |

**Constraints:**
- `UNIQUE(participant_id, phase)` — one response per participant per phase

---

### `coach_surveys`

Midpoint and endpoint survey scores submitted by coaches, one per group per phase.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `UUID` | PK | Unique identifier |
| `coach_id` | `UUID` | NOT NULL, FK → `coaches.id` | The coach |
| `group_id` | `UUID` | NOT NULL, FK → `cohort_groups.id` | The group being evaluated |
| `cohort_id` | `UUID` | NOT NULL, FK → `cohorts.id` | The cohort |
| `phase` | `survey_phase` | NOT NULL | `midpoint` or `endpoint` |
| `score` | `NUMERIC(3,1)` | NOT NULL, 1–5 | Numeric score (coach's assessment of the group) |
| `response_text` | `TEXT` | nullable | Primary qualitative open-ended response |
| `raw_responses` | `JSONB` | nullable | All question responses verbatim from the source spreadsheet |
| `submitted_at` | `TIMESTAMPTZ` | NOT NULL, default `NOW()` | Submission timestamp |

**Constraints:**
- `UNIQUE(coach_id, group_id, phase)` — one response per coach per group per phase

---

## Entity relationships

```
cohorts
  ├── cohort_groups (cohort_id)
  │     └── sessions (group_id)
  │           └── attendance_records (session_id)
  |     └── coaches  (coach_id)
  │
  ├── participants (cohort_id, group_id)
  │     ├── attendance_records (participant_id, cohort_id)
  │     └── participant_surveys (participant_id, cohort_id)
  │
  └── coach_surveys (cohort_id, group_id, coach_id)
      ├── coaches (coach_id)
      └── groupes (group_id)
```
