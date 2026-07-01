import type { HealthStatus, RiskLevel } from '@medley-test/shared';

type ParticipantStatus = 'active' | 'inactive' | 'left_company';

export function computeAttendanceRate(
  attended: number,
  partial: number,
  eligible: number,
): number {
  if (eligible === 0) return 1;
  return (attended + partial * 0.5) / eligible;
}

export function computeParticipantRisk(
  rate: number,
  unexcused: number,
  endpointScore: number | null,
  midpointScore: number | null,
): RiskLevel {
  if (rate < 0.6 || unexcused >= 2 || (endpointScore !== null && endpointScore <= 2.5)) {
    return 'high';
  }
  const drop = midpointScore !== null && endpointScore !== null ? midpointScore - endpointScore : 0;
  if (rate < 0.75 || unexcused === 1 || drop >= 1) return 'medium';
  return 'low';
}

export function computeParticipantSignals(
  rate: number,
  unexcused: number,
  midpointScore: number | null,
  endpointScore: number | null,
  status: ParticipantStatus,
): string[] {
  const participantSignals: string[] = [];
  
  if (rate < 0.75) {
    participantSignals.push(`Attendance below 75% (${Math.round(rate * 100)}%)`);
  }

  if (unexcused >= 2) {
    participantSignals.push(`${unexcused} unexcused absences`);
  } else if (unexcused === 1) {
    participantSignals.push('1 unexcused absence');
  }

  if (midpointScore !== null && endpointScore !== null && midpointScore - endpointScore >= 1) {
    participantSignals.push('Endpoint survey score declined from midpoint');
  }

  if (endpointScore !== null && endpointScore <= 2.5) {
    participantSignals.push('Endpoint survey score below healthy threshold');
  }

  if (status === 'inactive') {
    participantSignals.push('Inactive participant');
  }

  if (status === 'left_company') {
    participantSignals.push('Participant left the company');
  }
  return participantSignals;
}

export function computeGroupRisk(
  rate: number,
  atRiskCount: number,
  participantCount: number,
  coachEndScore: number | null,
  coachMidScore: number | null,
): RiskLevel {
  const atRiskRatio = participantCount > 0 ? atRiskCount / participantCount : 0;
  const drop = coachMidScore !== null && coachEndScore !== null ? coachMidScore - coachEndScore : 0;

  if (rate < 0.7 || atRiskRatio >= 0.35 || (coachEndScore !== null && coachEndScore <= 2.5)) {
    return 'high';
  }

  if (rate < 0.8 || atRiskRatio >= 0.2 || drop >= 0.75) {
    return 'medium';
  }

  if (rate < 0.9 || atRiskRatio >= 0.1) {
    return 'low';
  }

  return 'none';
}

export function computeGroupSignals(
  rate: number,
  atRiskCount: number,
  coachEndScore: number | null,
  coachMidScore: number | null,
): string[] {
  const groupSignals: string[] = [];

  if (rate < 0.8) {
    groupSignals.push(`Group attendance below 80% (${Math.round(rate * 100)}%)`);
  }

  if (atRiskCount > 0) {
    groupSignals.push(`${atRiskCount} at-risk participant${atRiskCount > 1 ? 's' : ''}`);
  }

  const drop = coachMidScore !== null && coachEndScore !== null ? coachMidScore - coachEndScore : 0;

  if (drop >= 0.75) {
    groupSignals.push('Coach feedback declining from midpoint to endpoint');
  }

  if (coachEndScore !== null && coachEndScore <= 2.5) {
    groupSignals.push('Coach feedback below healthy threshold');
  }

  return groupSignals;
}

export function computeTrend(
  mid: number | null,
  end: number | null,
): 'improving' | 'declining' | 'flat' | 'unknown' {
  if (mid === null || end === null) {
    return 'unknown';
  }
  
  const diff = end - mid;
  if (diff > 0.2) {
    return 'improving';
  }  
  if (diff < -0.2) {
    return 'declining';
  }

  return 'flat';
}

export function computeCohortStatus(groups: Array<{ riskLevel: RiskLevel }>): HealthStatus {
  if (groups.some((g) => g.riskLevel === 'high')) {
    return 'at_risk';
  }
  if (groups.some((g) => g.riskLevel === 'medium')) {
    return 'watch';
  }
  return 'healthy';
}
