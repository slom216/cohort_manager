import type { ParticipantSummary } from '@medley-test/shared';
import { listParticipants } from './participants.repository.js';
import {
  computeAttendanceRate,
  computeParticipantRisk,
  computeParticipantSignals,
} from '../../lib/risk.js';

export async function getAllParticipants(): Promise<ParticipantSummary[]> {
  const rows = await listParticipants();
  return rows.map((p) => {
    const rate = computeAttendanceRate(p.attended_sessions, p.partial_sessions, p.eligible_sessions);
    return {
      id: p.id,
      name: p.name,
      status: p.status,
      role: p.role ?? null,
      location: p.location ?? null,
      timezone: p.timezone ?? null,
      department: p.department ?? null,
      groupName: p.group_name,
      cohortName: p.cohort_name,
      attendanceRate: Math.round(rate * 1000) / 1000,
      attendedSessions: p.attended_sessions,
      partialSessions: p.partial_sessions,
      excusedAbsences: p.excused_absences,
      unexcusedAbsences: p.unexcused_absences,
      eligibleSessions: p.eligible_sessions,
      midpointScore: p.midpoint_score !== null ? Math.round(p.midpoint_score * 100) / 100 : null,
      endpointScore: p.endpoint_score !== null ? Math.round(p.endpoint_score * 100) / 100 : null,
      riskLevel: computeParticipantRisk(rate, p.unexcused_absences, p.endpoint_score, p.midpoint_score),
      signals: computeParticipantSignals(rate, p.unexcused_absences, p.midpoint_score, p.endpoint_score, p.status),
    };
  });
}
