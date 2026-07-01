import type { RiskLevel } from './cohortHealth.types.js';

export type AttendanceCellStatus =
  | 'attended'
  | 'partially_attended'
  | 'absent_excused'
  | 'absent_unexcused'
  | 'not_applicable';

export type SessionSummary = {
  id: string;
  sessionNumber: number;
  scheduledAt: string;
  status: 'scheduled' | 'completed' | 'cancelled';
  attendedCount: number;
  partialCount: number;
  absentCount: number;
};

export type ParticipantSessionAttendance = {
  sessionId: string;
  sessionNumber: number;
  status: AttendanceCellStatus;
};

export type GroupParticipantDetail = {
  id: string;
  name: string;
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
  midpointScore: number | null;
  endpointScore: number | null;
  riskLevel: RiskLevel;
  signals: string[];
  sessionAttendance: ParticipantSessionAttendance[];
};

export type GroupHealthDetail = {
  group: {
    id: string;
    name: string;
    coachName: string | null;
    cohortId: string;
    cohortName: string;
  };
  summary: {
    participantCount: number;
    attendanceRate: number;
    atRiskCount: number;
    coachMidpointScore: number | null;
    coachEndpointScore: number | null;
    riskLevel: RiskLevel;
    signals: string[];
  };
  sessions: SessionSummary[];
  participants: GroupParticipantDetail[];
  coachSurvey: {
    midpointScore: number | null;
    midpointText: string | null;
    endpointScore: number | null;
    endpointText: string | null;
  };
};
