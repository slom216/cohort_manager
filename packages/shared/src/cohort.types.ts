import type { CohortFormat } from './cohortHealth.types.js';

export type CohortListItem = {
  id: string;
  name: string;
  format: CohortFormat;
  startedAt: string | null;
  endedAt: string | null;
  groupCount: number;
  participantCount: number;
};
