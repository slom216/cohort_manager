export type ParticipantListRow = {
  id: string;
  name: string;
  status: 'active' | 'inactive' | 'left_company';
  role: string | null;
  location: string | null;
  timezone: string | null;
  department: string | null;
  group_name: string;
  cohort_name: string;
  attended_sessions: number;
  partial_sessions: number;
  excused_absences: number;
  unexcused_absences: number;
  eligible_sessions: number;
  midpoint_score: number | null;
  endpoint_score: number | null;
};
