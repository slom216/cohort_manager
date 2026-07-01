import type { CohortHealthSnapshot, CohortListItem } from '@medley-test/shared';

export async function fetchCohortHealthSnapshot(
  cohortId: string,
): Promise<CohortHealthSnapshot> {
  const baseUrl = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3200';

  console.log('Fetching cohort health snapshot from:', `${baseUrl}/api/cohorts/${cohortId}/health-snapshot`);

  const response = await fetch(`${baseUrl}/api/cohorts/${cohortId}/health-snapshot`);

  if (!response.ok) {
    throw new Error('Failed to fetch cohort health snapshot');
  }

  return response.json();
}

export async function fetchCohorts(): Promise<CohortListItem[]> {
  const baseUrl = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3200';
  const response = await fetch(`${baseUrl}/api/cohorts`);
  if (!response.ok) {
    throw new Error('Failed to fetch cohorts');
  }
  return response.json();
}
