export type CohortFormat = 'coach_led' | 'peer_led';

export type HealthStatus = 'healthy' | 'watch' | 'at_risk';

export type RiskLevel = 'none' | 'low' | 'medium' | 'high';

export type CohortHealthSnapshot = {
  cohort: {
    id: string;
    name: string;
    format: CohortFormat;
    groupCount: number;
    participantCount: number;
    expectedSessionCount: number;
  };

  summary: {
    attendanceRate: number;
    atRiskParticipantCount: number;
    atRiskGroupCount: number;
    midpointAverageScore: number | null;
    endpointAverageScore: number | null;
    healthStatus: HealthStatus;
  };

  groups: Array<{
    id: string;
    name: string;
    coachName: string | null;
    attendanceRate: number;
    participantCount: number;
    atRiskParticipantCount: number;
    midpointAverageScore: number | null;
    endpointAverageScore: number | null;
    changeInAverageScore: number | null;
    coachMidpointText: string | null;
    coachEndpointText: string | null;
    riskLevel: RiskLevel;
    signals: string[];
  }>;

  participants: Array<{
    id: string;
    name: string;
    groupName: string;
    status: 'active' | 'inactive' | 'left_company';
    role: string | null;
    location: string | null;
    timezone: string | null;
    department: string | null;
    attendanceRate: number;
    attendedSessions: number;
    partialSessions: number;
    excusedAbsences: number;
    unexcusedAbsences: number;
    midpointAverageScore: number | null;
    endpointAverageScore: number | null;
    changeInAverageScore: number | null;
    riskLevel: RiskLevel;
    signals: string[];
  }>;

  surveySignals: {
    participantMidpointAverage: number | null;
    participantEndpointAverage: number | null;
    coachMidpointAverage: number | null;
    coachEndpointAverage: number | null;
    participantTrend: 'improving' | 'declining' | 'flat' | 'unknown';
    coachTrend: 'improving' | 'declining' | 'flat' | 'unknown';
  };

  methodology: {
    attendanceWeighting: Record<string, string>;
    riskRules: string[];
    exclusions: string[];
    intentionallyOutOfScope: string[];
  };
};
