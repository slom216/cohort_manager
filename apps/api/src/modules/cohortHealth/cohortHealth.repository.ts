import { pool } from '../../db/pool.js';
import type { CohortListItem } from '@medley-test/shared';
import type { CohortRow, GroupRow, ParticipantRow, SurveyRow } from './cohortHealth.types.js';

export async function listCohorts(): Promise<CohortListItem[]> {
  const result = await pool.query<{
    id: string;
    name: string;
    format: 'coach_led' | 'peer_led';
    started_at: string | null;
    ended_at: string | null;
    group_count: number;
    participant_count: number;
  }>(
    `
    SELECT
      c.id,
      c.name,
      c.format,
      c.started_at::text,
      c.ended_at::text,
      COUNT(DISTINCT cg.id)::int AS group_count,
      COUNT(DISTINCT p.id)::int  AS participant_count
    FROM cohorts c
    LEFT JOIN cohort_groups cg ON cg.cohort_id = c.id
    LEFT JOIN participants p ON p.cohort_id = c.id
    GROUP BY c.id
    ORDER BY c.started_at DESC NULLS LAST`,
  );
  return result.rows.map((r) => ({
    id: r.id,
    name: r.name,
    format: r.format,
    startedAt: r.started_at,
    endedAt: r.ended_at,
    groupCount: r.group_count,
    participantCount: r.participant_count,
  }));
}

export async function getCohort(cohortId: string): Promise<CohortRow | null> {
  const result = await pool.query<CohortRow>(
    `
    SELECT
      c.id,
      c.name,
      c.format,
      COUNT(DISTINCT cg.id)::int AS group_count,
      COUNT(DISTINCT p.id)::int  AS participant_count,
      (SELECT COUNT(*) FROM sessions s WHERE s.cohort_id = c.id AND s.status != 'cancelled')::int AS expected_session_count
    FROM cohorts c
    LEFT JOIN cohort_groups cg ON cg.cohort_id = c.id
    LEFT JOIN participants p ON p.cohort_id = c.id
    WHERE c.id = $1
    GROUP BY c.id`,
    [cohortId],
  );
  return result.rows[0] ?? null;
}

export async function getParticipants(cohortId: string): Promise<ParticipantRow[]> {
  const result = await pool.query<ParticipantRow>(
    `
    SELECT
      p.id,
      p.name,
      p.group_id,
      cg.name AS group_name,
      p.status,
      p.left_at::text,
      p.role,
      p.location,
      p.timezone,
      p.department,
      COUNT(ar.id) FILTER (WHERE ar.status = 'attended')::int AS attended_sessions,
      COUNT(ar.id) FILTER (WHERE ar.status = 'partially_attended')::int AS partial_sessions,
      COUNT(ar.id) FILTER (WHERE ar.status = 'absent' AND ar.absence_type = 'excused')::int AS excused_absences,
      COUNT(ar.id) FILTER (WHERE ar.status = 'absent' AND ar.absence_type = 'unexcused')::int AS unexcused_absences,
      COUNT(ar.id)::int AS eligible_sessions,
      AVG(ps_mid.score)::float  AS midpoint_score,
      AVG(ps_end.score)::float  AS endpoint_score
    FROM participants p
    JOIN cohort_groups cg ON cg.id = p.group_id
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
    WHERE p.cohort_id = $1
    GROUP BY p.id, p.name, p.group_id, cg.name, p.status, p.left_at, p.role, p.location, p.timezone, p.department`,
    [cohortId],
  );
  return result.rows;
}

export async function getGroups(cohortId: string): Promise<GroupRow[]> {
  const result = await pool.query<GroupRow>(
    `
    SELECT
      cg.id,
      cg.name,
      co.name AS coach_name,
      COUNT(DISTINCT p.id)::int AS participant_count,
      SUM(
        CASE ar.status
          WHEN 'attended' THEN 1.0
          WHEN 'partially_attended' THEN 0.5
          ELSE 0.0
        END
      )::float AS attended_weight_sum,
      COUNT(ar.id)::float AS eligible_sessions_sum,
      cs_mid.score::float AS midpoint_score,
      cs_end.score::float AS endpoint_score,
      cs_mid.response_text AS midpoint_text,
      cs_end.response_text AS endpoint_text
    FROM cohort_groups cg
    LEFT JOIN coaches co ON co.id = cg.coach_id
    LEFT JOIN participants p ON p.group_id = cg.id
    LEFT JOIN sessions s
      ON s.group_id = cg.id AND s.status != 'cancelled'
      AND (p.joined_at IS NULL OR s.scheduled_at::date >= p.joined_at)
      AND (p.left_at IS NULL OR s.scheduled_at::date <= p.left_at)
    LEFT JOIN attendance_records ar
      ON ar.session_id = s.id AND ar.participant_id = p.id
    LEFT JOIN (SELECT group_id, score, response_text FROM coach_surveys WHERE phase = 'midpoint') cs_mid
      ON cs_mid.group_id = cg.id
    LEFT JOIN (SELECT group_id, score, response_text FROM coach_surveys WHERE phase = 'endpoint') cs_end
      ON cs_end.group_id = cg.id
    WHERE cg.cohort_id = $1
    GROUP BY cg.id, cg.name, co.name, cs_mid.score, cs_mid.response_text, cs_end.score, cs_end.response_text`,
    [cohortId],
  );
  return result.rows;
}

export async function getSurveySignals(cohortId: string): Promise<SurveyRow> {
  const result = await pool.query<SurveyRow>(
    `
    SELECT
      AVG(ps_mid.score)::float AS participant_midpoint,
      AVG(ps_end.score)::float AS participant_endpoint,
      AVG(cs_mid.score)::float AS coach_midpoint,
      AVG(cs_end.score)::float AS coach_endpoint
    FROM cohorts c
    LEFT JOIN (SELECT cohort_id, AVG(score) AS score FROM participant_surveys WHERE phase = 'midpoint' GROUP BY cohort_id) ps_mid
      ON ps_mid.cohort_id = c.id
    LEFT JOIN (SELECT cohort_id, AVG(score) AS score FROM participant_surveys WHERE phase = 'endpoint' GROUP BY cohort_id) ps_end
      ON ps_end.cohort_id = c.id
    LEFT JOIN (SELECT cohort_id, AVG(score) AS score FROM coach_surveys WHERE phase = 'midpoint' GROUP BY cohort_id) cs_mid
      ON cs_mid.cohort_id = c.id
    LEFT JOIN (SELECT cohort_id, AVG(score) AS score FROM coach_surveys WHERE phase = 'endpoint' GROUP BY cohort_id) cs_end
      ON cs_end.cohort_id = c.id
    WHERE c.id = $1`,
    [cohortId],
  );

  return result.rows[0];
}
