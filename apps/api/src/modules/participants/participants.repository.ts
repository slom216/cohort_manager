import { pool } from '../../db/pool.js';
import type { ParticipantListRow } from './participants.types.js';

export async function listParticipants(): Promise<ParticipantListRow[]> {
  const result = await pool.query<ParticipantListRow>(`
    SELECT
      p.id,
      p.name,
      p.status,
      p.role,
      p.location,
      p.timezone,
      p.department,
      cg.name  AS group_name,
      c.name   AS cohort_name,
      COUNT(ar.id) FILTER (WHERE ar.status = 'attended')::int AS attended_sessions,
      COUNT(ar.id) FILTER (WHERE ar.status = 'partially_attended')::int AS partial_sessions,
      COUNT(ar.id) FILTER (WHERE ar.status = 'absent' AND ar.absence_type = 'excused')::int AS excused_absences,
      COUNT(ar.id) FILTER (WHERE ar.status = 'absent' AND ar.absence_type = 'unexcused')::int AS unexcused_absences,
      COUNT(ar.id)::int AS eligible_sessions,
      AVG(ps_mid.score)::float AS midpoint_score,
      AVG(ps_end.score)::float AS endpoint_score
    FROM participants p
    JOIN cohort_groups cg ON cg.id = p.group_id
    JOIN cohorts c ON c.id = p.cohort_id
    LEFT JOIN sessions s
      ON s.group_id = p.group_id
      AND s.status != 'cancelled'
      AND (p.joined_at IS NULL OR s.scheduled_at::date >= p.joined_at)
      AND (p.left_at  IS NULL OR s.scheduled_at::date <= p.left_at)
    LEFT JOIN attendance_records ar
      ON ar.session_id = s.id AND ar.participant_id = p.id
    LEFT JOIN participant_surveys ps_mid
      ON ps_mid.participant_id = p.id AND ps_mid.phase = 'midpoint'
    LEFT JOIN participant_surveys ps_end
      ON ps_end.participant_id = p.id AND ps_end.phase = 'endpoint'
    GROUP BY
      p.id, p.name, p.status, p.role, p.location, p.timezone, p.department,
      cg.name, c.name
    ORDER BY p.name
  `);
  return result.rows;
}
