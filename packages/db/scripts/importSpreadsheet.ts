import { fileURLToPath } from 'url';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import * as XLSX from 'xlsx';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const EXCEL_PATH = process.argv[2];
if (!EXCEL_PATH) {
  console.error('Usage: tsx scripts/importSpreadsheet.ts <path-to-xlsx>');
  process.exit(1);
}

const OUTPUT_PATH = path.resolve(__dirname, '../seed/seed.sql');

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function deterministicUUID(seed: string): string {
  const h = crypto.createHash('md5').update(seed).digest('hex');
  const variant = ((parseInt(h[16], 16) & 0x3) | 0x8).toString(16);
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-${variant}${h.slice(17, 20)}-${h.slice(20, 32)}`;
}

function sq(s: string | null | undefined): string {
  if (s == null || s === '') return 'NULL';
  return `'${String(s).replace(/'/g, "''")}'`;
}

function sqJson(obj: Record<string, unknown> | null | undefined): string {
  if (!obj || Object.keys(obj).length === 0) return 'NULL';
  return `'${JSON.stringify(obj).replace(/'/g, "''")}'::jsonb`;
}

const LIKERT_SCALE: Record<string, number> = {
  'Very satisfied': 5.0,
  'Strongly agree': 4.5,
  'Satisfied': 4.0,
  'Agree': 3.5,
  'Neutral': 3.0,
  'Neither agree nor disagree': 3.0,
  'Dissatisfied': 2.5,
  'Disagree': 2.0,
  'Strongly disagree': 1.5,
  'Very dissatisfied': 1.0,
};

function likertScore(val: unknown): number | null {
  if (typeof val !== 'string') return null;
  return LIKERT_SCALE[val.trim()] ?? null;
}

// ---------------------------------------------------------------------------
// Attendance parsing
// ---------------------------------------------------------------------------

type AttendanceRecord = {
  idx: number;
  status: 'attended' | 'partially_attended' | 'absent';
  absenceType: 'excused' | 'unexcused' | null;
  absenceReason: 'business_conflict' | 'personal_conflict' | null;
};

function parseAttendance(raw: unknown): AttendanceRecord[] {
  if (typeof raw !== 'string' || !raw.trim()) return [];
  return raw.split(',').map((entry, idx) => {
    const attendance = entry.trim();
    if (attendance === 'Attended') {
      return { idx, status: 'attended', absenceType: null, absenceReason: null };
    }
    if (attendance === 'Partially Attended') {
      return { idx, status: 'partially_attended', absenceType: null, absenceReason: null };
    }
    if (attendance === 'Excused Absence - Business Conflict') {
      return { idx, status: 'absent', absenceType: 'excused', absenceReason: 'business_conflict' };
    }
    if (attendance === 'Excused Absence - Personal Conflict') {
      return { idx, status: 'absent', absenceType: 'excused', absenceReason: 'personal_conflict' };
    }
    return { idx, status: 'absent', absenceType: 'unexcused', absenceReason: null };
  });
}

function mapStatus(raw: string): string {
  if (raw === 'Left company') return 'left_company';
  return raw.toLowerCase();
}

// ---------------------------------------------------------------------------
// Session schedule — bi-weekly sessions at 8:30 AM ET (13:30 UTC)
// Derived from timeslot column: Tuesday, Wednesday, or Thursday
// ---------------------------------------------------------------------------

const SESSION_DATES: Record<string, string[]> = {
  'Client25-01': [
    // Tuesday 8:30-9:45 ET
    '2025-01-21 13:30:00+00',
    '2025-02-04 13:30:00+00',
    '2025-02-18 13:30:00+00',
    '2025-03-04 13:30:00+00',
    '2025-03-18 13:30:00+00',
    '2025-04-01 13:30:00+00',
    '2025-04-15 13:30:00+00',
    '2025-04-29 13:30:00+00',
  ],
  'Client25-02': [
    // Wednesday 8:30-9:45 ET
    '2025-01-22 13:30:00+00',
    '2025-02-05 13:30:00+00',
    '2025-02-19 13:30:00+00',
    '2025-03-05 13:30:00+00',
    '2025-03-19 13:30:00+00',
    '2025-04-02 13:30:00+00',
    '2025-04-16 13:30:00+00',
    '2025-04-30 13:30:00+00',
  ],
  'Client25-03': [
    // Thursday 8:30-9:45 ET
    '2025-01-23 13:30:00+00',
    '2025-02-06 13:30:00+00',
    '2025-02-20 13:30:00+00',
    '2025-03-06 13:30:00+00',
    '2025-03-20 13:30:00+00',
    '2025-04-03 13:30:00+00',
    '2025-04-17 13:30:00+00',
    '2025-05-01 13:30:00+00',
  ],
};

// ---------------------------------------------------------------------------
// Parse Excel
// ---------------------------------------------------------------------------

type Row = Record<string, unknown>;

const wb = XLSX.readFile(path.resolve(EXCEL_PATH));

function sheet(name: string): Row[] {
  if (!wb.Sheets[name]) throw new Error(`Sheet "${name}" not found. Available: ${wb.SheetNames.join(', ')}`);
  return XLSX.utils.sheet_to_json<Row>(wb.Sheets[name]);
}

const participantRows = sheet('Participant');
const midpointParticipantRows = sheet('Midpoint - Participant');
const endpointParticipantRows = sheet('Endpoint - Participant');
const midpointCoachRows = sheet('Midpoint - Coach');
const endpointCoachRows = sheet('Endpoint - Coach');

console.log(`Participants         : ${participantRows.length}`);
console.log(`Midpoint surveys     : ${midpointParticipantRows.length}`);
console.log(`Endpoint surveys     : ${endpointParticipantRows.length}`);
console.log(`Coach midpoint       : ${midpointCoachRows.length}`);
console.log(`Coach endpoint       : ${endpointCoachRows.length}`);

// ---------------------------------------------------------------------------
// Coaches
// ---------------------------------------------------------------------------

const coachMap = new Map<string, { id: string; name: string; email: string }>();

for (const row of [...midpointCoachRows, ...endpointCoachRows]) {
  const email = row['Coach email'] as string;
  const name = row['Coach name'] as string;
  if (email && !coachMap.has(email)) {
    coachMap.set(email, { id: deterministicUUID(`coach:${email}`), name, email });
  }
}

// ---------------------------------------------------------------------------
// Groups — coach assignment comes from participant rows
// ---------------------------------------------------------------------------

const groupCoachEmail = new Map<string, string>();
for (const row of participantRows) {
  const grp = row['Group'] as string;
  const coach = row['Coach email'] as string;
  if (grp && coach && !groupCoachEmail.has(grp)) groupCoachEmail.set(grp, coach);
}

const groupMap = new Map<string, { id: string; name: string; coachEmail: string }>();
for (const [name, coachEmail] of groupCoachEmail.entries()) {
  groupMap.set(name, { id: deterministicUUID(`group:${name}`), name, coachEmail });
}

// ---------------------------------------------------------------------------
// Participant sheet — locate pre-program intake columns by regex
// ---------------------------------------------------------------------------

const participantKeys = Object.keys(participantRows[0] ?? {});
const GOALS_COL = participantKeys.find((k) => /most eager to enhance|two areas/i.test(k)) ?? '';
const COACHING_EXP_COL = participantKeys.find((k) => /experience.*professional coaching|professional coaching.*experience/i.test(k)) ?? '';
const EXPECTATIONS_COL = participantKeys.find((k) => /fast forward|end of the program/i.test(k)) ?? '';

// ---------------------------------------------------------------------------
// Participants
// ---------------------------------------------------------------------------

type Participant = {
  id: string;
  email: string;
  name: string;
  groupName: string;
  status: string;
  role: string;
  location: string;
  timezone: string;
  department: string;
  externalId: string;
  joinedAt: string;
  leftAt: string | null;
  attEntries: AttendanceRecord[];
  manager: string;
  tenure: string;
  preProgramResponses: Record<string, string>;
};

const COHORT_ID = '11111111-1111-1111-1111-111111111111';

const participants: Participant[] = [];

for (const row of participantRows) {
  const email = row['Email Address'] as string;
  const groupName = row['Group'] as string;
  if (!email || !groupName) continue;

  const attEntries = parseAttendance(row['ATTENDANCE STATUS (FROM ATTENDANCE)']);
  const status = mapStatus((row['Status'] as string) ?? 'active');
  const sessions = SESSION_DATES[groupName] ?? [];
  const joinedAt = sessions[0]?.split(' ')[0] ?? '2025-01-21';

  // For participants who left early (fewer attendance records than sessions),
  // set left_at to the day before the first session they didn't attend.
  let leftAt: string | null = null;
  if ((status === 'left_company' || status === 'inactive') && attEntries.length < sessions.length) {
    const nextIdx = attEntries.length;
    if (nextIdx < sessions.length) {
      const nextSessionDate = new Date(sessions[nextIdx].split(' ')[0]);
      nextSessionDate.setDate(nextSessionDate.getDate() - 1);
      leftAt = nextSessionDate.toISOString().split('T')[0];
    }
  }

  const firstName = (row['First Name'] ?? '') as string;
  const lastName = (row['Last Name'] ?? '') as string;
  const fullName = `${firstName} ${lastName}`.trim() || email.split('@')[0];

  const preProgramResponses: Record<string, string> = {};
  if (GOALS_COL && row[GOALS_COL]) preProgramResponses['goals_areas'] = String(row[GOALS_COL]);
  if (COACHING_EXP_COL && row[COACHING_EXP_COL]) preProgramResponses['coaching_experience'] = String(row[COACHING_EXP_COL]);
  if (EXPECTATIONS_COL && row[EXPECTATIONS_COL]) preProgramResponses['expectations'] = String(row[EXPECTATIONS_COL]);
  if (row['Attended wrap'] != null) preProgramResponses['attended_wrap'] = String(row['Attended wrap']);

  participants.push({
    id: deterministicUUID(`participant:${email}`),
    email,
    name: fullName,
    groupName,
    status,
    role: (row['Role'] ?? '') as string,
    location: (row['Location'] ?? '') as string,
    timezone: (row['Timezone'] ?? '') as string,
    department: ((row['Department / Platform'] ?? row['Department'] ?? '') as string).trim(),
    externalId: (row['record id'] ?? row['Record ID'] ?? '') as string,
    joinedAt,
    leftAt,
    attEntries,
    manager: (row['Manager'] ?? '') as string,
    tenure: (row['Tenure'] ?? '') as string,
    preProgramResponses,
  });
}

const participantByEmail = new Map(participants.map((p) => [p.email, p]));

// ---------------------------------------------------------------------------
// Survey lookups
// ---------------------------------------------------------------------------

// Columns that identify the respondent — excluded from raw_responses
const PARTICIPANT_SURVEY_EXCLUDE = new Set([
  'Email Address', 'First Name', 'Last Name',
  'Record ID', 'record id', 'participant table recordid',
  'Group (from Participant)', 'Group',
  'Participant Attendance Rate (from Participant)',
  'Coach email',
  'Attendance Status (from Attendance) (from Participant)',
  "Group's attendance rate (from Group) (from Participant)",
]);

const COACH_SURVEY_EXCLUDE = new Set(['Coach email', 'Coach name', 'Stage']);

function findSatisfactionColumn(rows: Row[]): string | null {
  if (!rows[0]) return null;
  const keys = Object.keys(rows[0]);
  return keys.find((k) => /overall\s*satisfaction|overall\s*experience|overall.*satis/i.test(k)) ?? null;
}

type ParticipantSurveyEntry = {
  score: number | null;
  responseText: string | null;
  rawResponses: Record<string, unknown>;
};

function buildParticipantSurveyLookup(rows: Row[]): Map<string, ParticipantSurveyEntry> {
  const scoreCol = findSatisfactionColumn(rows);
  // Primary qualitative question: "What else can you share about your satisfaction..."
  const responseTextCol = rows[0]
    ? (Object.keys(rows[0]).find((k) => /what else can you share/i.test(k)) ?? null)
    : null;

  const map = new Map<string, ParticipantSurveyEntry>();
  for (const row of rows) {
    const email = row['Email Address'] as string;
    if (!email) continue;
    const score = scoreCol ? likertScore(row[scoreCol]) : null;
    const responseText = responseTextCol ? ((row[responseTextCol] as string) || null) : null;

    // Store every non-identifier column verbatim for full fidelity
    const rawResponses: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(row)) {
      if (!PARTICIPANT_SURVEY_EXCLUDE.has(k)) rawResponses[k] = v ?? null;
    }

    map.set(email, { score, responseText, rawResponses });
  }
  return map;
}

type CoachSurveyEntry = {
  score: number | null;
  text: string | null;
  rawResponses: Record<string, unknown>;
};

function buildCoachSurveyLookup(rows: Row[]): Map<string, CoachSurveyEntry> {
  const scoreCol = rows[0]
    ? (Object.keys(rows[0]).find((k) => /satisfied|satisfaction/i.test(k)) ?? null)
    : null;
  // Primary text response: first non-excluded, non-score column
  const textCol = rows[0]
    ? (Object.keys(rows[0]).find((k) => !COACH_SURVEY_EXCLUDE.has(k) && k !== scoreCol) ?? null)
    : null;

  const map = new Map<string, CoachSurveyEntry>();
  for (const row of rows) {
    const email = row['Coach email'] as string;
    if (!email) continue;
    const score = scoreCol ? likertScore(row[scoreCol]) : null;
    const text = textCol ? ((row[textCol] as string) || null) : null;

    const rawResponses: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(row)) {
      if (!COACH_SURVEY_EXCLUDE.has(k)) rawResponses[k] = v ?? null;
    }

    map.set(email, { score, text, rawResponses });
  }
  return map;
}

const midpointSurveys = buildParticipantSurveyLookup(midpointParticipantRows);
const endpointSurveys = buildParticipantSurveyLookup(endpointParticipantRows);
const coachMidpoint = buildCoachSurveyLookup(midpointCoachRows);
const coachEndpoint = buildCoachSurveyLookup(endpointCoachRows);

// ---------------------------------------------------------------------------
// Build SQL
// ---------------------------------------------------------------------------

const out: string[] = [
  '-- Auto-generated from Excel import.',
  `-- Source: ${path.basename(EXCEL_PATH)}`,
  `-- Generated: ${new Date().toISOString()}`,
  '',
  'BEGIN;',
  '',
  '-- Wipe existing data in dependency order',
  'TRUNCATE coach_surveys, participant_surveys, attendance_records, sessions,',
  '         participants, cohort_groups, cohorts, coaches RESTART IDENTITY CASCADE;',
  '',
];

// Coaches
out.push('-- Coaches');
out.push('INSERT INTO coaches (id, name, email) VALUES');
out.push(
  [...coachMap.values()]
    .map((c) => `  (${sq(c.id)}, ${sq(c.name)}, ${sq(c.email)})`)
    .join(',\n') + ';',
);
out.push('');

// Cohort
out.push('-- Cohort');
out.push(`INSERT INTO cohorts (id, name, format, started_at, ended_at) VALUES`);
out.push(
  `  (${sq(COHORT_ID)}, 'Q1 2025 Leadership Cohort', 'coach_led', '2025-01-21', '2025-05-01');`,
);
out.push('');

// Groups
out.push('-- Groups');
out.push('INSERT INTO cohort_groups (id, cohort_id, coach_id, name) VALUES');
out.push(
  [...groupMap.values()]
    .map((g) => {
      const coach = coachMap.get(g.coachEmail);
      return `  (${sq(g.id)}, ${sq(COHORT_ID)}, ${sq(coach?.id)}, ${sq(g.name)})`;
    })
    .join(',\n') + ';',
);
out.push('');

// Participants
out.push('-- Participants');
out.push(
  'INSERT INTO participants' +
    ' (id, cohort_id, group_id, name, email, status, joined_at, left_at,' +
    '  external_id, role, location, timezone, department,' +
    '  manager, tenure, pre_program_responses) VALUES',
);
out.push(
  participants
    .map((p) => {
      const grp = groupMap.get(p.groupName)!;
      const leftAt = p.leftAt ? sq(p.leftAt) : 'NULL';
      const preProgram = Object.keys(p.preProgramResponses).length > 0
        ? sqJson(p.preProgramResponses as Record<string, unknown>)
        : 'NULL';
      return (
        `  (${sq(p.id)}, ${sq(COHORT_ID)}, ${sq(grp.id)}, ${sq(p.name)}, ${sq(p.email)},` +
        ` '${p.status}', '${p.joinedAt}', ${leftAt},` +
        ` ${sq(p.externalId)}, ${sq(p.role)}, ${sq(p.location)}, ${sq(p.timezone)}, ${sq(p.department)},` +
        ` ${sq(p.manager)}, ${sq(p.tenure)}, ${preProgram})`
      );
    })
    .join(',\n') + ';',
);
out.push('');

// Sessions — 8 per group
out.push('-- Sessions');
out.push(
  'INSERT INTO sessions (id, cohort_id, group_id, session_number, status, scheduled_at) VALUES',
);
const sessionRows: string[] = [];
for (const [groupName, dates] of Object.entries(SESSION_DATES)) {
  const grp = groupMap.get(groupName);
  if (!grp) continue;
  dates.forEach((scheduledAt, i) => {
    const sessId = deterministicUUID(`session:${groupName}:${i + 1}`);
    sessionRows.push(
      `  (${sq(sessId)}, ${sq(COHORT_ID)}, ${sq(grp.id)}, ${i + 1}, 'completed', '${scheduledAt}')`,
    );
  });
}
out.push(sessionRows.join(',\n') + ';');
out.push('');

// Attendance records
out.push('-- Attendance records');
out.push(
  'INSERT INTO attendance_records (id, session_id, participant_id, status, absence_type, absence_reason) VALUES',
);
const attRows: string[] = [];
for (const p of participants) {
  for (const att of p.attEntries) {
    const sessId = deterministicUUID(`session:${p.groupName}:${att.idx + 1}`);
    const attId = deterministicUUID(`attendance:${p.email}:${att.idx + 1}`);
    const absType = att.absenceType ? `'${att.absenceType}'` : 'NULL';
    const absReason = att.absenceReason ? `'${att.absenceReason}'` : 'NULL';
    attRows.push(
      `  (${sq(attId)}, ${sq(sessId)}, ${sq(p.id)}, '${att.status}', ${absType}, ${absReason})`,
    );
  }
}
out.push(attRows.join(',\n') + ';');
out.push('');

// Participant surveys — score, primary response_text, and full raw_responses JSONB
const surveyRows: string[] = [];
for (const p of participants) {
  const mid = midpointSurveys.get(p.email);
  if (mid?.score != null) {
    const id = deterministicUUID(`psurvey:${p.email}:midpoint`);
    surveyRows.push(
      `  (${sq(id)}, ${sq(p.id)}, ${sq(COHORT_ID)}, 'midpoint', ${mid.score.toFixed(1)}, ${sq(mid.responseText)}, ${sqJson(mid.rawResponses)})`,
    );
  }
  const end = endpointSurveys.get(p.email);
  if (end?.score != null) {
    const id = deterministicUUID(`psurvey:${p.email}:endpoint`);
    surveyRows.push(
      `  (${sq(id)}, ${sq(p.id)}, ${sq(COHORT_ID)}, 'endpoint', ${end.score.toFixed(1)}, ${sq(end.responseText)}, ${sqJson(end.rawResponses)})`,
    );
  }
}
out.push('-- Participant surveys');
out.push(
  'INSERT INTO participant_surveys (id, participant_id, cohort_id, phase, score, response_text, raw_responses) VALUES',
);
out.push(surveyRows.join(',\n') + ';');
out.push('');

// Coach surveys — fanned out per group per coach, with full raw_responses JSONB
const coachSurveyRows: string[] = [];
for (const [groupName, grp] of groupMap.entries()) {
  const coach = coachMap.get(grp.coachEmail);
  if (!coach) continue;

  const mid = coachMidpoint.get(coach.email);
  if (mid?.score != null) {
    const id = deterministicUUID(`csurvey:${coach.email}:${groupName}:midpoint`);
    coachSurveyRows.push(
      `  (${sq(id)}, ${sq(coach.id)}, ${sq(grp.id)}, ${sq(COHORT_ID)}, 'midpoint', ${mid.score.toFixed(1)}, ${sq(mid.text)}, ${sqJson(mid.rawResponses)})`,
    );
  }
  const end = coachEndpoint.get(coach.email);
  if (end?.score != null) {
    const id = deterministicUUID(`csurvey:${coach.email}:${groupName}:endpoint`);
    coachSurveyRows.push(
      `  (${sq(id)}, ${sq(coach.id)}, ${sq(grp.id)}, ${sq(COHORT_ID)}, 'endpoint', ${end.score.toFixed(1)}, ${sq(end.text)}, ${sqJson(end.rawResponses)})`,
    );
  }
}
out.push('-- Coach surveys');
out.push(
  'INSERT INTO coach_surveys (id, coach_id, group_id, cohort_id, phase, score, response_text, raw_responses) VALUES',
);
out.push(coachSurveyRows.join(',\n') + ';');
out.push('');

out.push('COMMIT;');
out.push('');

// ---------------------------------------------------------------------------
// Write output
// ---------------------------------------------------------------------------

fs.writeFileSync(OUTPUT_PATH, out.join('\n'), 'utf8');

console.log(`\n✓ Seed written to ${OUTPUT_PATH}`);
console.log(`  Coaches              : ${coachMap.size}`);
console.log(`  Groups               : ${groupMap.size}`);
console.log(`  Participants         : ${participants.length}`);
console.log(`  Sessions             : ${sessionRows.length}`);
console.log(`  Attendance records   : ${attRows.length}`);
console.log(`  Participant surveys  : ${surveyRows.length}`);
console.log(`  Coach surveys        : ${coachSurveyRows.length}`);
console.log('');

// Report which pre-program intake columns were found (useful for debugging)
console.log('Pre-program columns detected:');
console.log(`  goals_areas          : ${GOALS_COL ? '✓' : '✗ not found'}`);
console.log(`  coaching_experience  : ${COACHING_EXP_COL ? '✓' : '✗ not found'}`);
console.log(`  expectations         : ${EXPECTATIONS_COL ? '✓' : '✗ not found'}`);

// Spot-check: count participants with at least one pre-program response
const withPreProgram = participants.filter((p) => Object.keys(p.preProgramResponses).length > 0);
console.log(`  Participants with intake data: ${withPreProgram.length} / ${participants.length}`);
