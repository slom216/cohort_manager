import type { GroupHealthDetail, AttendanceCellStatus } from '@medley-test/shared';
import * as repo from './groupHealth.repository.js';
import {
  computeAttendanceRate,
  computeParticipantRisk,
  computeParticipantSignals,
  computeGroupRisk,
  computeGroupSignals,
} from '../../lib/risk.js';

export async function getGroupHealthDetail(
  cohortId: string,
  groupId: string,
): Promise<GroupHealthDetail | null> {
  const [groupInfo, sessions, participants, attendanceRecords, coachSurveyRows] = await Promise.all([
    repo.getGroupInfo(cohortId, groupId),
    repo.getGroupSessions(groupId),
    repo.getGroupParticipants(groupId),
    repo.getGroupAttendanceRecords(groupId),
    repo.getGroupCoachSurvey(groupId),
  ]);

  if (!groupInfo) return null;

  // Index attendance records by participantId → sessionId
  type RecordKey = `${string}:${string}`;
  const attendanceIndex = new Map<
    RecordKey,
    { status: string; absence_type: string | null }
  >();
  for (const r of attendanceRecords) {
    attendanceIndex.set(`${r.participant_id}:${r.session_id}`, {
      status: r.status,
      absence_type: r.absence_type,
    });
  }

  const coachMid = coachSurveyRows.find((r) => r.phase === 'midpoint') ?? null;
  const coachEnd = coachSurveyRows.find((r) => r.phase === 'endpoint') ?? null;

  const detailedParticipants = participants.map((p) => {
    const rate = computeAttendanceRate(p.attended, p.partial, p.eligible);
    const risk = computeParticipantRisk(rate, p.unexcused, p.endpoint_score, p.midpoint_score);
    const signals = computeParticipantSignals(rate, p.unexcused, p.midpoint_score, p.endpoint_score, p.status);

    const sessionAttendance = sessions.map((s) => {
      const record = attendanceIndex.get(`${p.id}:${s.id}`);
      let cellStatus: AttendanceCellStatus;

      if (!record) {
        // Session is outside the participant's active window
        cellStatus = 'not_applicable';
      } else if (record.status === 'absent') {
        cellStatus = record.absence_type === 'excused' ? 'absent_excused' : 'absent_unexcused';
      } else {
        cellStatus = record.status as AttendanceCellStatus;
      }

      return {
        sessionId: s.id,
        sessionNumber: s.session_number,
        status: cellStatus,
      };
    });

    return {
      id: p.id,
      name: p.name,
      status: p.status,
      role: p.role ?? null,
      location: p.location ?? null,
      timezone: p.timezone ?? null,
      department: p.department ?? null,
      attendanceRate: Math.round(rate * 1000) / 1000,
      attendedSessions: p.attended,
      partialSessions: p.partial,
      excusedAbsences: p.excused,
      unexcusedAbsences: p.unexcused,
      midpointScore: p.midpoint_score !== null ? Math.round(p.midpoint_score * 100) / 100 : null,
      endpointScore: p.endpoint_score !== null ? Math.round(p.endpoint_score * 100) / 100 : null,
      riskLevel: risk,
      signals,
      sessionAttendance,
    };
  });

  const atRiskCount = detailedParticipants.filter((p) => p.riskLevel !== 'low').length;
  const totalWeight = participants.reduce((sum, p) => {
    const rate = computeAttendanceRate(p.attended, p.partial, p.eligible);
    return sum + rate * p.eligible;
  }, 0);
  const totalEligible = participants.reduce((sum, p) => sum + p.eligible, 0);
  const groupRate = totalEligible > 0 ? totalWeight / totalEligible : 1;

  const risk = computeGroupRisk(
    groupRate,
    atRiskCount,
    participants.length,
    coachEnd?.score ?? null,
    coachMid?.score ?? null,
  );

  return {
    group: {
      id: groupInfo.id,
      name: groupInfo.name,
      coachName: groupInfo.coach_name,
      cohortId: groupInfo.cohort_id,
      cohortName: groupInfo.cohort_name,
    },
    summary: {
      participantCount: participants.length,
      attendanceRate: Math.round(groupRate * 1000) / 1000,
      atRiskCount,
      coachMidpointScore: coachMid ? Math.round(coachMid.score * 100) / 100 : null,
      coachEndpointScore: coachEnd ? Math.round(coachEnd.score * 100) / 100 : null,
      riskLevel: risk,
      signals: computeGroupSignals(groupRate, atRiskCount, coachEnd?.score ?? null, coachMid?.score ?? null),
    },
    sessions: sessions.map((s) => ({
      id: s.id,
      sessionNumber: s.session_number,
      scheduledAt: s.scheduled_at,
      status: s.status,
      attendedCount: s.attended_count,
      partialCount: s.partial_count,
      absentCount: s.absent_count,
    })),
    participants: detailedParticipants,
    coachSurvey: {
      midpointScore: coachMid ? Math.round(coachMid.score * 100) / 100 : null,
      midpointText: coachMid?.response_text ?? null,
      endpointScore: coachEnd ? Math.round(coachEnd.score * 100) / 100 : null,
      endpointText: coachEnd?.response_text ?? null,
    },
  };
}
