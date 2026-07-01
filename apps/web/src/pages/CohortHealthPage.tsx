/// <reference types="react/jsx-runtime" />
import { useParams, useNavigate } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import {
  Container,
  Stack,
  Title,
  Text,
  Badge,
  Alert,
  Skeleton,
  Group,
  Button,
} from '@mantine/core';
import { fetchCohortHealthSnapshot } from '../api/cohortHealthApi.js';
import { CohortSummaryCards } from '../components/CohortSummaryCards.js';
import { GroupHealthTable } from '../components/GroupHealthTable.js';
import { AtRiskParticipantsTable } from '../components/AtRiskParticipantsTable.js';
import { SurveySignals } from '../components/SurveySignals.js';
import { CoachFeedbackSection } from '../components/CoachFeedbackSection.js';
import { MethodologyPanel } from '../components/MethodologyPanel.js';
import type { HealthStatus } from '@medley-test/shared';

const STATUS_COLOR: Record<HealthStatus, string> = {
  healthy: 'green',
  watch: 'yellow',
  at_risk: 'red',
};

const STATUS_LABEL: Record<HealthStatus, string> = {
  healthy: 'Healthy',
  watch: 'Watch',
  at_risk: 'At Risk',
};

export function CohortHealthPage() {
  const { cohortId } = useParams<{ cohortId: string }>();
  const navigate = useNavigate();

  const { data, isLoading, error } = useQuery({
    queryKey: ['cohortHealth', cohortId],
    queryFn: () => fetchCohortHealthSnapshot(cohortId!),
    enabled: !!cohortId,
  });

  if (isLoading) {
    return (
      <Container size="lg" py="xl">
        <Stack gap="md">
          <Skeleton height={40} width={300} />
          <Skeleton height={24} width={200} />
          <Skeleton height={120} />
          <Skeleton height={200} />
          <Skeleton height={200} />
        </Stack>
      </Container>
    );
  }

  if (error || !data) {
    return (
      <Container size="lg" py="xl">
        <Alert color="red" title="Error">
          Failed to load cohort health snapshot. Make sure the API is running and the cohort ID is valid.
        </Alert>
      </Container>
    );
  }

  const { cohort, summary } = data;

  return (
    <Container size="lg" py="xl">
      <Stack gap="xl">
        <Button
          variant="subtle"
          size="sm"
          onClick={() => navigate('/')}
          style={{ alignSelf: 'flex-start', paddingLeft: 0 }}
        >
          ← Back to Cohorts
        </Button>

        <Stack gap="xs">
          <Group align="center" gap="sm">
            <Title order={1}>{cohort.name}</Title>
            <Badge
              color={STATUS_COLOR[summary.healthStatus]}
              size="lg"
              variant="filled"
            >
              {STATUS_LABEL[summary.healthStatus]}
            </Badge>
          </Group>
          <Text c="dimmed">
            {cohort.format === 'coach_led' ? 'Coach-led' : 'Peer-led'} cohort &middot;{' '}
            {cohort.groupCount} groups &middot; {cohort.participantCount} participants
          </Text>
        </Stack>

        <CohortSummaryCards summary={summary} />
        <GroupHealthTable groups={data.groups} />
        <AtRiskParticipantsTable participants={data.participants} />
        <SurveySignals signals={data.surveySignals} />
        <CoachFeedbackSection groups={data.groups} />
        <MethodologyPanel methodology={data.methodology} />
      </Stack>
    </Container>
  );
}
