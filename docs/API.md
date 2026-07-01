# API Reference

Base URL: `http://localhost:3200`

All responses are JSON. No authentication is required.

---

## Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/cohorts` | List all cohorts |
| GET | `/api/cohorts/:cohortId/health-snapshot` | Full cohort health dashboard |
| GET | `/api/cohorts/:cohortId/groups/:groupId` | Group drill-down with attendance matrix |
| GET | `/api/participants` | All participants across all cohorts |

---

## GET /api/cohorts

Returns all cohorts for the selection screen.

**Request**
```
GET /api/cohorts
```
No parameters, no body.

**Response 200**
```json
[
  {
    "id": "11111111-1111-1111-1111-111111111111",
    "name": "Q1 2025 Leadership Cohort",
    "format": "coach_led",
    "startedAt": "2025-01-21",
    "endedAt": "2025-05-01",
    "groupCount": 3,
    "participantCount": 22
  }
]
```

| Field | Type | Description |
|-------|------|-------------|
| `id` | `string` (UUID) | Cohort identifier |
| `name` | `string` | Cohort display name |
| `format` | `"coach_led" \| "peer_led"` | Program format |
| `startedAt` | `string \| null` | ISO date of first session |
| `endedAt` | `string \| null` | ISO date of last session |
| `groupCount` | `number` | Number of groups in the cohort |
| `participantCount` | `number` | Total participants enrolled |

---

## GET /api/cohorts/:cohortId/health-snapshot

Full health dashboard for a cohort — summary stats, all groups, all participants, survey signals, and methodology notes.

**Request**
```
GET /api/cohorts/11111111-1111-1111-1111-111111111111/health-snapshot
```

| Parameter | In | Required | Description |
|-----------|----|----------|-------------|
| `cohortId` | path | yes | Must be a valid UUID |

**Response 200**
```json
{
  "cohort": {
    "id": "11111111-1111-1111-1111-111111111111",
    "name": "Q1 2025 Leadership Cohort",
    "format": "coach_led",
    "groupCount": 3,
    "participantCount": 22,
    "expectedSessionCount": 24
  },
  "summary": {
    "attendanceRate": 0.763,
    "atRiskParticipantCount": 10,
    "atRiskGroupCount": 3,
    "midpointAverageScore": 3.66,
    "endpointAverageScore": 3.75,
    "healthStatus": "at_risk"
  },
  "groups": [
    {
      "id": "ef6a2571-a179-4e39-9923-a9228e0c3e1b",
      "name": "Client25-01",
      "coachName": "Coach 2",
      "attendanceRate": 0.81,
      "participantCount": 7,
      "atRiskParticipantCount": 4,
      "midpointAverageScore": 4.0,
      "endpointAverageScore": 4.0,
      "coachMidpointText": "I'd describe the group's energy as steady…",
      "coachEndpointText": "I found this cohort rewarding to coach…",
      "riskLevel": "high",
      "signals": ["4 at-risk participants"]
    }
  ],
  "participants": [
    {
      "id": "5103d761-fd59-4a3a-b351-65ccaa91c828",
      "name": "FirstName5 LastName5",
      "groupName": "Client25-01",
      "status": "active",
      "role": "Cyber Threat Intelligence",
      "location": "Location 1",
      "timezone": "ET",
      "department": "Dept 1",
      "attendanceRate": 0.938,
      "attendedSessions": 7,
      "partialSessions": 1,
      "excusedAbsences": 0,
      "unexcusedAbsences": 0,
      "midpointAverageScore": 4.0,
      "endpointAverageScore": 4.0,
      "riskLevel": "low",
      "signals": []
    }
  ],
  "surveySignals": {
    "participantMidpointAverage": 3.66,
    "participantEndpointAverage": 3.75,
    "coachMidpointAverage": 4.33,
    "coachEndpointAverage": 4.33,
    "participantTrend": "flat",
    "coachTrend": "flat"
  },
  "methodology": {
    "attendanceWeighting": {
      "attended": "1.0",
      "partially_attended": "0.5",
      "absent_excused": "0.0 (tracked separately)",
      "absent_unexcused": "0.0 (tracked separately)",
      "cancelled_sessions": "Excluded from denominator",
      "outside_active_window": "Excluded if participant has a left_at date"
    },
    "riskRules": ["…"],
    "exclusions": ["…"],
    "intentionallyOutOfScope": ["…"]
  }
}
```

**`cohort` object**

| Field | Type | Description |
|-------|------|-------------|
| `id` | `string` (UUID) | Cohort identifier |
| `name` | `string` | Display name |
| `format` | `"coach_led" \| "peer_led"` | Program format |
| `groupCount` | `number` | Number of groups |
| `participantCount` | `number` | Total participants |
| `expectedSessionCount` | `number` | Total non-cancelled sessions across all groups |

**`summary` object**

| Field | Type | Description |
|-------|------|-------------|
| `attendanceRate` | `number` | Cohort-wide weighted rate (0–1) |
| `atRiskParticipantCount` | `number` | Participants with risk level medium or high |
| `atRiskGroupCount` | `number` | Groups with risk level medium or high |
| `midpointAverageScore` | `number \| null` | Average midpoint survey score (1–5) |
| `endpointAverageScore` | `number \| null` | Average endpoint survey score (1–5) |
| `healthStatus` | `"healthy" \| "watch" \| "at_risk"` | Overall cohort status |

**`groups[]` items**

| Field | Type | Description |
|-------|------|-------------|
| `id` | `string` (UUID) | Group identifier |
| `name` | `string` | Group name |
| `coachName` | `string \| null` | Assigned coach, or null if unassigned |
| `attendanceRate` | `number` | Weighted group attendance rate (0–1) |
| `participantCount` | `number` | Active participants in group |
| `atRiskParticipantCount` | `number` | Participants rated medium or high risk |
| `midpointAverageScore` | `number \| null` | Coach midpoint survey score (1–5) |
| `endpointAverageScore` | `number \| null` | Coach endpoint survey score (1–5) |
| `coachMidpointText` | `string \| null` | Coach's primary qualitative midpoint response |
| `coachEndpointText` | `string \| null` | Coach's primary qualitative endpoint response |
| `riskLevel` | `"low" \| "medium" \| "high"` | Computed group risk level |
| `signals` | `string[]` | Human-readable reasons for the risk level |

**`participants[]` items**

| Field | Type | Description |
|-------|------|-------------|
| `id` | `string` (UUID) | Participant identifier |
| `name` | `string` | Full name |
| `groupName` | `string` | Name of the group they belong to |
| `status` | `"active" \| "inactive" \| "left_company"` | Enrollment status |
| `role` | `string \| null` | Job role |
| `location` | `string \| null` | Office location |
| `timezone` | `string \| null` | Timezone abbreviation |
| `department` | `string \| null` | Department or platform |
| `attendanceRate` | `number` | Weighted attendance rate (0–1) |
| `attendedSessions` | `number` | Sessions fully attended |
| `partialSessions` | `number` | Sessions partially attended |
| `excusedAbsences` | `number` | Absences marked excused |
| `unexcusedAbsences` | `number` | Absences marked unexcused |
| `midpointAverageScore` | `number \| null` | Midpoint survey score (1–5) |
| `endpointAverageScore` | `number \| null` | Endpoint survey score (1–5) |
| `riskLevel` | `"low" \| "medium" \| "high"` | Computed participant risk level |
| `signals` | `string[]` | Human-readable reasons for the risk level |

**`surveySignals` object**

| Field | Type | Description |
|-------|------|-------------|
| `participantMidpointAverage` | `number \| null` | Cohort-wide avg participant midpoint score |
| `participantEndpointAverage` | `number \| null` | Cohort-wide avg participant endpoint score |
| `coachMidpointAverage` | `number \| null` | Avg coach midpoint score across groups |
| `coachEndpointAverage` | `number \| null` | Avg coach endpoint score across groups |
| `participantTrend` | `"improving" \| "declining" \| "flat" \| "unknown"` | Direction of participant score change |
| `coachTrend` | `"improving" \| "declining" \| "flat" \| "unknown"` | Direction of coach score change |

Trend is `"improving"` when endpoint − midpoint > 0.2, `"declining"` when < −0.2, `"flat"` otherwise, `"unknown"` when either score is missing.

**Error responses**

| Status | Body | Condition |
|--------|------|-----------|
| 400 | `{ "errors": [{ "type": "field", "msg": "cohortId must be a valid UUID", "path": "cohortId", "location": "params" }] }` | `cohortId` is not a valid UUID |
| 404 | `{ "error": "Cohort not found" }` | UUID is valid but cohort does not exist |

---

## GET /api/cohorts/:cohortId/groups/:groupId

Group drill-down with per-session attendance counts, full per-participant session matrix, and the coach's survey responses.

**Request**
```
GET /api/cohorts/11111111-1111-1111-1111-111111111111/groups/ef6a2571-a179-4e39-9923-a9228e0c3e1b
```

| Parameter | In | Required | Description |
|-----------|----|----------|-------------|
| `cohortId` | path | yes | Must be a valid UUID |
| `groupId` | path | yes | Must be a valid UUID |

**Response 200**
```json
{
  "group": {
    "id": "ef6a2571-a179-4e39-9923-a9228e0c3e1b",
    "name": "Client25-01",
    "coachName": "Coach 2",
    "cohortId": "11111111-1111-1111-1111-111111111111",
    "cohortName": "Q1 2025 Leadership Cohort"
  },
  "summary": {
    "participantCount": 7,
    "attendanceRate": 0.81,
    "atRiskCount": 4,
    "coachMidpointScore": 4.0,
    "coachEndpointScore": 4.0,
    "riskLevel": "high",
    "signals": ["4 at-risk participants"]
  },
  "sessions": [
    {
      "id": "10e3de25-8bff-49ec-ac0a-c78baac493c2",
      "sessionNumber": 1,
      "scheduledAt": "2025-01-21 13:30:00+00",
      "status": "completed",
      "attendedCount": 7,
      "partialCount": 0,
      "absentCount": 0
    }
  ],
  "participants": [
    {
      "id": "5103d761-fd59-4a3a-b351-65ccaa91c828",
      "name": "FirstName5 LastName5",
      "status": "active",
      "role": "Cyber Threat Intelligence",
      "location": "Location 1",
      "timezone": "ET",
      "department": "Dept 1",
      "attendanceRate": 0.938,
      "attendedSessions": 7,
      "partialSessions": 1,
      "excusedAbsences": 0,
      "unexcusedAbsences": 0,
      "midpointScore": 4.0,
      "endpointScore": 4.0,
      "riskLevel": "low",
      "signals": [],
      "sessionAttendance": [
        {
          "sessionId": "10e3de25-8bff-49ec-ac0a-c78baac493c2",
          "sessionNumber": 1,
          "status": "attended"
        },
        {
          "sessionId": "cb03ee6b-c2bb-4378-8f96-b7f6536e1686",
          "sessionNumber": 2,
          "status": "absent_unexcused"
        }
      ]
    }
  ],
  "coachSurvey": {
    "midpointScore": 4.0,
    "midpointText": "I'd describe the group's energy as steady…",
    "endpointScore": 4.0,
    "endpointText": "I found this cohort rewarding to coach…"
  }
}
```

**`sessions[]` items**

| Field | Type | Description |
|-------|------|-------------|
| `id` | `string` (UUID) | Session identifier |
| `sessionNumber` | `number` | 1-based sequence number within the group |
| `scheduledAt` | `string` | Timestamptz of the session |
| `status` | `"scheduled" \| "completed" \| "cancelled"` | Session status |
| `attendedCount` | `number` | Participants who fully attended |
| `partialCount` | `number` | Participants who partially attended |
| `absentCount` | `number` | Participants who were absent (excused or unexcused) |

**`participants[]` items** — same fields as the health-snapshot endpoint, plus:

| Field | Type | Description |
|-------|------|-------------|
| `midpointScore` | `number \| null` | Named `midpointScore` here (vs `midpointAverageScore` in health-snapshot) |
| `endpointScore` | `number \| null` | Named `endpointScore` here |
| `sessionAttendance` | `object[]` | One entry per group session |

**`sessionAttendance[]` items**

| Field | Type | Description |
|-------|------|-------------|
| `sessionId` | `string` (UUID) | References a session in `sessions[]` |
| `sessionNumber` | `number` | Matches `sessions[].sessionNumber` |
| `status` | `string` | `"attended"`, `"partially_attended"`, `"absent_excused"`, `"absent_unexcused"`, or `"not_applicable"` (session is outside the participant's active window) |

**`coachSurvey` object**

| Field | Type | Description |
|-------|------|-------------|
| `midpointScore` | `number \| null` | Coach satisfaction score at midpoint (1–5) |
| `midpointText` | `string \| null` | Coach's primary qualitative midpoint response |
| `endpointScore` | `number \| null` | Coach satisfaction score at endpoint (1–5) |
| `endpointText` | `string \| null` | Coach's primary qualitative endpoint response |

**Error responses**

| Status | Body | Condition |
|--------|------|-----------|
| 400 | `{ "errors": [...] }` | Either path param is not a valid UUID (may contain two error entries) |
| 404 | `{ "error": "Group not found" }` | UUIDs are valid but group does not exist |

---

## GET /api/participants

All participants across every cohort in a flat list. Used by the By Department and By Location views. Risk level and signals are computed server-side using the same rules as the health-snapshot endpoint.

**Request**
```
GET /api/participants
```
No parameters, no body.

**Response 200** — array ordered by name
```json
[
  {
    "id": "5103d761-fd59-4a3a-b351-65ccaa91c828",
    "name": "FirstName5 LastName5",
    "status": "active",
    "role": "Cyber Threat Intelligence",
    "location": "Location 1",
    "timezone": "ET",
    "department": "Dept 1",
    "groupName": "Client25-01",
    "cohortName": "Q1 2025 Leadership Cohort",
    "attendanceRate": 0.938,
    "attendedSessions": 7,
    "partialSessions": 1,
    "excusedAbsences": 0,
    "unexcusedAbsences": 0,
    "eligibleSessions": 8,
    "midpointScore": 4.0,
    "endpointScore": 4.0,
    "riskLevel": "low",
    "signals": []
  }
]
```

| Field | Type | Description |
|-------|------|-------------|
| `id` | `string` (UUID) | Participant identifier |
| `name` | `string` | Full name |
| `status` | `"active" \| "inactive" \| "left_company"` | Enrollment status |
| `role` | `string \| null` | Job role |
| `location` | `string \| null` | Office location |
| `timezone` | `string \| null` | Timezone abbreviation |
| `department` | `string \| null` | Department or platform |
| `groupName` | `string` | Name of the group they belong to |
| `cohortName` | `string` | Name of the cohort |
| `attendanceRate` | `number` | Weighted attendance rate (0–1) |
| `attendedSessions` | `number` | Sessions fully attended |
| `partialSessions` | `number` | Sessions partially attended |
| `excusedAbsences` | `number` | Absences marked excused |
| `unexcusedAbsences` | `number` | Absences marked unexcused |
| `eligibleSessions` | `number` | Denominator — excludes cancelled sessions and sessions outside the participant's active window |
| `midpointScore` | `number \| null` | Midpoint survey score (1–5) |
| `endpointScore` | `number \| null` | Endpoint survey score (1–5) |
| `riskLevel` | `"low" \| "medium" \| "high"` | Computed risk level |
| `signals` | `string[]` | Human-readable risk reasons |

---

## Risk level computation

Applied server-side on all three data-returning endpoints.

### Participant risk

| Level | Conditions (any one triggers it) |
|-------|----------------------------------|
| `high` | Attendance rate < 60%, OR unexcused absences ≥ 2, OR endpoint score ≤ 2.5 |
| `medium` | Attendance rate < 75%, OR 1 unexcused absence, OR endpoint score dropped ≥ 1 pt from midpoint |
| `low` | None of the above |

### Group risk

| Level | Conditions (any one triggers it) |
|-------|----------------------------------|
| `high` | Group attendance < 70%, OR ≥ 35% of participants at medium/high risk, OR coach endpoint score ≤ 2.5 |
| `medium` | Group attendance < 80%, OR ≥ 20% of participants at medium/high risk, OR coach score dropped ≥ 0.75 from midpoint |
| `low` | None of the above |

### Cohort health status

| Status | Condition |
|--------|-----------|
| `at_risk` | Any group is `high` risk |
| `watch` | Any group is `medium` risk (and none are `high`) |
| `healthy` | All groups are `low` risk |

---

## Attendance weighting

Sessions are weighted when computing rates:

| Record type | Weight |
|-------------|--------|
| Attended | 1.0 |
| Partially attended | 0.5 |
| Absent (excused or unexcused) | 0.0 |
| Cancelled session | Excluded from denominator |
| Session outside participant's active window | Excluded from denominator |

A participant's active window starts at their `joined_at` date and ends at their `left_at` date (inclusive). Sessions before or after this window do not count for or against their rate.
