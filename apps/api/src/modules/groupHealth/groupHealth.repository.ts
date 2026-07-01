import { pool } from '../../db/pool.js';
import { AttendanceRecordRow, CoachSurveyRow, GroupInfoRow, GroupParticipantRow, SessionRow } from './groupHealth.types.js';

export async function getGroupInfo(
  cohortId: string,
  groupId: string,
): Promise<GroupInfoRow | null> {
  const result = await pool.query<GroupInfoRow>(
    `
    SELECT cg.id, cg.name, co.name AS coach_name, c.id AS cohort_id, c.name AS cohort_name
    FROM cohort_groups cg
    JOIN cohorts c ON c.id = cg.cohort_id
    LEFT JOIN coaches co ON co.id = cg.coach_id
    WHERE cg.id = $1 AND cg.cohort_id = $2`,
    [groupId, cohortId],
  );
  return result.rows[0] ?? null;
}

export async function getGroupSessions(groupId: string): Promise<SessionRow[]> {
  const result = await pool.query<SessionRow>(
    `
    SELECT
      s.id,
      s.session_number,
      s.scheduled_at::text,
      s.status,
      COUNT(ar.id) FILTER (WHERE ar.status = 'attended')::int AS attended_count,
      COUNT(ar.id) FILTER (WHERE ar.status = 'partially_attended')::int AS partial_count,
      COUNT(ar.id) FILTER (WHERE ar.status = 'absent')::int AS absent_count
    FROM sessions s
    LEFT JOIN attendance_records ar ON ar.session_id = s.id
    WHERE s.group_id = $1
    GROUP BY s.id
    ORDER BY s.session_number`,
    [groupId],
  );
  return result.rows;
}

export async function getGroupParticipants(
  groupId: string,
): Promise<GroupParticipantRow[]> {
  const result = await pool.query<GroupParticipantRow>(
    `
    SELECT
      p.id,
      p.name,
      p.status,
      p.joined_at::text,
      p.left_at::text,
      p.role,
      p.location,
      p.timezone,
      p.department,
      COUNT(ar.id) FILTER (WHERE ar.status = 'attended')::int AS attended,
      COUNT(ar.id) FILTER (WHERE ar.status = 'partially_attended')::int AS partial,
      COUNT(ar.id) FILTER (WHERE ar.status = 'absent' AND ar.absence_type = 'excused')::int AS excused,
      COUNT(ar.id) FILTER (WHERE ar.status = 'absent' AND ar.absence_type = 'unexcused')::int AS unexcused,
      COUNT(ar.id)::int AS eligible,
      AVG(ps_mid.score)::float AS midpoint_score,
      AVG(ps_end.score)::float AS endpoint_score
    FROM participants p
    LEFT JOIN sessions s
      ON s.group_id = p.group_id
      AND s.status != 'cancelled'
      AND (p.joined_at IS NULL OR s.scheduled_at::date >= p.joined_at)
      AND (p.left_at IS NULL OR s.scheduled_at::date <= p.left_at)
    LEFT JOIN attendance_records ar
      ON ar.session_id = s.id AND ar.participant_id = p.id
    LEFT JOIN participant_surveys ps_mid
      ON ps_mid.participant_id = p.id AND ps_mid.phase = 'midpoint'
    LEFT JOIN participant_surveys ps_end
      ON ps_end.participant_id = p.id AND ps_end.phase = 'endpoint'
    WHERE p.group_id = $1
    GROUP BY p.id, p.role, p.location, p.timezone, p.department
    ORDER BY p.name`,
    [groupId],
  );
  return result.rows;
}

export async function getGroupAttendanceRecords(
  groupId: string,
): Promise<AttendanceRecordRow[]> {
  const result = await pool.query<AttendanceRecordRow>(
    `
    SELECT ar.participant_id, ar.session_id, s.session_number, ar.status, ar.absence_type
    FROM attendance_records ar
    JOIN sessions s ON s.id = ar.session_id
    WHERE s.group_id = $1`,
    [groupId],
  );
  return result.rows;
}

export async function getGroupCoachSurvey(
  groupId: string,
): Promise<CoachSurveyRow[]> {
  const result = await pool.query<CoachSurveyRow>(
    `
    SELECT phase, score::float, response_text
    FROM coach_surveys
    WHERE group_id = $1`,
    [groupId],
  );
  return result.rows;
}
