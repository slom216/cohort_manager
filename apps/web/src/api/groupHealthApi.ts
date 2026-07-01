import type { GroupHealthDetail } from '@medley-test/shared';

export async function fetchGroupHealthDetail(
  cohortId: string,
  groupId: string,
): Promise<GroupHealthDetail> {
  const baseUrl = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3200';
  const response = await fetch(`${baseUrl}/api/cohorts/${cohortId}/groups/${groupId}`);
  if (!response.ok) {
    throw new Error('Failed to fetch group health detail');
  }
  return response.json();
}
