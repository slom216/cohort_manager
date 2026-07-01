import type { CohortHealthSnapshot } from '@medley-test/shared';
import * as repo from './cohortHealth.repository.js';
import type { ParticipantRow } from './cohortHealth.types.js';
import {
  computeAttendanceRate,
  computeParticipantRisk,
  computeParticipantSignals,
  computeGroupRisk,
  computeGroupSignals,
  computeTrend,
  computeCohortStatus,
} from '../../lib/risk.js';

export async function getCohortHealthSnapshot(cohortId: string): Promise<CohortHealthSnapshot | null> {
  const [cohortRow, participantRows, groupRows, surveyRow] = await Promise.all([
    repo.getCohort(cohortId),
    repo.getParticipants(cohortId),
    repo.getGroups(cohortId),
    repo.getSurveySignals(cohortId),
  ]);

  if (!cohortRow) return null;

  const participantsByGroup = new Map<string, ParticipantRow[]>();
  for (const p of participantRows) {
    const list = participantsByGroup.get(p.group_id) ?? [];
    list.push(p);
    participantsByGroup.set(p.group_id, list);
  }

  const groups: CohortHealthSnapshot['groups'] = groupRows.map((g) => {
    const groupParticipants = participantsByGroup.get(g.id) ?? [];
    const atRiskParticipants = groupParticipants.filter((p) => {
      if (p.status === 'left_company') return false;
      const r = computeAttendanceRate(p.attended_sessions, p.partial_sessions, p.eligible_sessions);
      return computeParticipantRisk(r, p.unexcused_absences, p.endpoint_score, p.midpoint_score) !== 'low';
    });
    const rate =
      g.eligible_sessions_sum > 0
        ? g.attended_weight_sum / g.eligible_sessions_sum
        : 1;
    const risk = computeGroupRisk(rate, atRiskParticipants.length, g.participant_count, g.endpoint_score, g.midpoint_score);

    return {
      id: g.id,
      name: g.name,
      coachName: g.coach_name,
      attendanceRate: Math.round(rate * 1000) / 1000,
      participantCount: g.participant_count,
      atRiskParticipantCount: atRiskParticipants.length,
      midpointAverageScore: g.midpoint_score !== null ? Math.round(g.midpoint_score * 100) / 100 : null,
      endpointAverageScore: g.endpoint_score !== null ? Math.round(g.endpoint_score * 100) / 100 : null,
      changeInAverageScore: g.midpoint_score !== null && g.endpoint_score !== null ? Math.round((g.endpoint_score - g.midpoint_score) * 100) / 100 : null,
      coachMidpointText: g.midpoint_text ?? null,
      coachEndpointText: g.endpoint_text ?? null,
      riskLevel: risk,
      signals: computeGroupSignals(rate, atRiskParticipants.length, g.endpoint_score, g.midpoint_score),
    };
  });

  const participants: CohortHealthSnapshot['participants'] = participantRows.map((p) => {
    const rate = computeAttendanceRate(p.attended_sessions, p.partial_sessions, p.eligible_sessions);
    const risk = p.status === 'left_company'
      ? 'low'
      : computeParticipantRisk(rate, p.unexcused_absences, p.endpoint_score, p.midpoint_score);
    return {
      id: p.id,
      name: p.name,
      groupName: p.group_name,
      status: p.status,
      role: p.role ?? null,
      location: p.location ?? null,
      timezone: p.timezone ?? null,
      department: p.department ?? null,
      attendanceRate: Math.round(rate * 1000) / 1000,
      attendedSessions: p.attended_sessions,
      partialSessions: p.partial_sessions,
      excusedAbsences: p.excused_absences,
      unexcusedAbsences: p.unexcused_absences,
      midpointAverageScore: p.midpoint_score !== null ? Math.round(p.midpoint_score * 100) / 100 : null,
      endpointAverageScore: p.endpoint_score !== null ? Math.round(p.endpoint_score * 100) / 100 : null,
      changeInAverageScore: p.midpoint_score !== null && p.endpoint_score !== null ? Math.round((p.endpoint_score - p.midpoint_score) * 100) / 100 : null,
      riskLevel: risk,
      signals: computeParticipantSignals(rate, p.unexcused_absences, p.midpoint_score, p.endpoint_score, p.status),
    };
  });

  const atRiskParticipants = participants.filter((p) => p.riskLevel !== 'low');
  const atRiskGroups = groups.filter((g) => g.riskLevel !== 'low');

  const totalWeightedAttendance = groupRows.reduce((sum, g) => sum + g.attended_weight_sum, 0);
  const totalEligibleSessions = groupRows.reduce((sum, g) => sum + g.eligible_sessions_sum, 0);
  const cohortAttendanceRate = totalEligibleSessions > 0
    ? totalWeightedAttendance / totalEligibleSessions
    : 1;

  const allMidpoint = participantRows.map((p) => p.midpoint_score).filter((s): s is number => s !== null);
  const allEndpoint = participantRows.map((p) => p.endpoint_score).filter((s): s is number => s !== null);
  const avgMidpoint = allMidpoint.length ? allMidpoint.reduce((a, b) => a + b, 0) / allMidpoint.length : null;
  const avgEndpoint = allEndpoint.length ? allEndpoint.reduce((a, b) => a + b, 0) / allEndpoint.length : null;

  const surveySignals: CohortHealthSnapshot['surveySignals'] = {
    participantMidpointAverage: surveyRow.participant_midpoint !== null ? Math.round(surveyRow.participant_midpoint * 100) / 100 : null,
    participantEndpointAverage: surveyRow.participant_endpoint !== null ? Math.round(surveyRow.participant_endpoint * 100) / 100 : null,
    coachMidpointAverage: surveyRow.coach_midpoint !== null ? Math.round(surveyRow.coach_midpoint * 100) / 100 : null,
    coachEndpointAverage: surveyRow.coach_endpoint !== null ? Math.round(surveyRow.coach_endpoint * 100) / 100 : null,
    participantTrend: computeTrend(surveyRow.participant_midpoint, surveyRow.participant_endpoint),
    coachTrend: computeTrend(surveyRow.coach_midpoint, surveyRow.coach_endpoint),
  };

  return {
    cohort: {
      id: cohortRow.id,
      name: cohortRow.name,
      format: cohortRow.format,
      groupCount: cohortRow.group_count,
      participantCount: cohortRow.participant_count,
      expectedSessionCount: cohortRow.expected_session_count,
    },
    summary: {
      attendanceRate: Math.round(cohortAttendanceRate * 1000) / 1000,
      atRiskParticipantCount: atRiskParticipants.length,
      atRiskGroupCount: atRiskGroups.length,
      midpointAverageScore: avgMidpoint !== null ? Math.round(avgMidpoint * 100) / 100 : null,
      endpointAverageScore: avgEndpoint !== null ? Math.round(avgEndpoint * 100) / 100 : null,
      healthStatus: computeCohortStatus(groups),
    },
    groups,
    participants,
    surveySignals,
    methodology: {
      attendanceWeighting: {
        attended: '1.0',
        partially_attended: '0.5',
        absent_excused: '0.0 (tracked separately)',
        absent_unexcused: '0.0 (tracked separately)',
        cancelled_sessions: 'Excluded from denominator',
        outside_active_window: 'Excluded if participant has a left_at date',
      },
      riskRules: [
        'Participant HIGH: attendance < 60%, OR unexcused absences ≥ 2, OR endpoint score ≤ 2.5',
        'Participant MEDIUM: attendance < 75%, OR 1 unexcused absence, OR endpoint score declined ≥ 1 pt from midpoint',
        'Group HIGH: attendance < 70%, OR ≥ 35% of participants at risk, OR endpoint score ≤ 2.5',
        'Group MEDIUM: attendance < 80%, OR ≥ 20% of participants at risk, OR score declined ≥ 0.75 from midpoint',
        'Cohort AT_RISK: any high-risk group; WATCH: any medium-risk group; HEALTHY: otherwise',
      ],
      exclusions: [
        'Cancelled sessions excluded from attendance denominator',
        'Sessions before participant joined excluded',
        'Sessions after participant left_at excluded',
        'Inactive participants remain visible for historical context',
        'Participants who left the company are excluded from risk evaluation — they carry no risk level and do not affect group or cohort health scores',
      ],
      intentionallyOutOfScope: [
        'Authentication and authorization',
        'Google OAuth',
        'RabbitMQ / event-driven notifications',
        'Redis rate limiting',
        'AWS Bedrock / AI-driven coaching suggestions',
        'Socket.io real-time updates',
        'S3 file uploads',
        'Terraform / Kubernetes / ArgoCD',
        'Production deployment pipeline',
        'Configurable per-cohort health thresholds',
        'Full spreadsheet ingestion engine',
      ],
    },
  };
}
