import type { ParticipantSummary } from '@medley-test/shared';

const API = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3200';

export async function fetchAllParticipants(): Promise<ParticipantSummary[]> {
  const res = await fetch(`${API}/api/participants`);
  if (!res.ok) throw new Error(`Failed to fetch participants: ${res.status}`);
  return res.json();
}
