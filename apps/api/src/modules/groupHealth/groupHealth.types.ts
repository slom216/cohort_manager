export type GroupInfoRow = {
  id: string;
  name: string;
  coach_name: string | null;
  cohort_id: string;
  cohort_name: string;
};

export type SessionRow = {
  id: string;
  session_number: number;
  scheduled_at: string;
  status: 'scheduled' | 'completed' | 'cancelled';
  attended_count: number;
  partial_count: number;
  absent_count: number;
};

export type GroupParticipantRow = {
  id: string;
  name: string;
  status: 'active' | 'inactive' | 'left_company';
  joined_at: string | null;
  left_at: string | null;
  role: string | null;
  location: string | null;
  timezone: string | null;
  department: string | null;
  attended: number;
  partial: number;
  excused: number;
  unexcused: number;
  eligible: number;
  midpoint_score: number | null;
  endpoint_score: number | null;
};

export type AttendanceRecordRow = {
  participant_id: string;
  session_id: string;
  session_number: number;
  status: 'attended' | 'partially_attended' | 'absent';
  absence_type: 'excused' | 'unexcused' | null;
};

export type CoachSurveyRow = {
  phase: 'midpoint' | 'endpoint';
  score: number;
  response_text: string | null;
};
