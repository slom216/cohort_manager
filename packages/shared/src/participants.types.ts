import type { RiskLevel } from './cohortHealth.types.js';

export type ParticipantSummary = {
  id: string;
  name: string;
  status: 'active' | 'inactive' | 'left_company';
  role: string | null;
  location: string | null;
  timezone: string | null;
  department: string | null;
  groupName: string;
  cohortName: string;
  attendanceRate: number;
  attendedSessions: number;
  partialSessions: number;
  excusedAbsences: number;
  unexcusedAbsences: number;
  eligibleSessions: number;
  midpointScore: number | null;
  endpointScore: number | null;
  riskLevel: RiskLevel;
  signals: string[];
};
