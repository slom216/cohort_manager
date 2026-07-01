export type ParticipantRow = {
  id: string;
  name: string;
  group_id: string;
  group_name: string;
  status: 'active' | 'inactive' | 'left_company';
  left_at: string | null;
  role: string | null;
  location: string | null;
  timezone: string | null;
  department: string | null;
  attended_sessions: number;
  partial_sessions: number;
  excused_absences: number;
  unexcused_absences: number;
  eligible_sessions: number;
  midpoint_score: number | null;
  endpoint_score: number | null;
};

export type GroupRow = {
  id: string;
  name: string;
  coach_name: string | null;
  participant_count: number;
  attended_weight_sum: number;
  eligible_sessions_sum: number;
  midpoint_score: number | null;
  endpoint_score: number | null;
  midpoint_text: string | null;
  endpoint_text: string | null;
};

export type CohortRow = {
  id: string;
  name: string;
  format: 'coach_led' | 'peer_led';
  group_count: number;
  participant_count: number;
  expected_session_count: number;
};

export type SurveyRow = {
  participant_midpoint: number | null;
  participant_endpoint: number | null;
  coach_midpoint: number | null;
  coach_endpoint: number | null;
};
