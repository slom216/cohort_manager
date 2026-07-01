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
  Grid,
  Card,
  Progress,
  Divider,
} from '@mantine/core';
import { fetchGroupHealthDetail } from '../api/groupHealthApi.js';
import { SessionAttendanceMatrix } from '../components/SessionAttendanceMatrix.js';
import { ParticipantBreakdownTable } from '../components/ParticipantBreakdownTable.js';
import { CoachSurveyPanel } from '../components/CoachSurveyPanel.js';
import type { RiskLevel } from '@medley-test/shared';

const RISK_COLOR: Record<RiskLevel, string> = {
  low: 'green',
  medium: 'yellow',
  high: 'red',
};

const RISK_LABEL: Record<RiskLevel, string> = {
  low: 'Low Risk',
  medium: 'Watch',
  high: 'At Risk',
};

export function GroupHealthDetailPage() {
  const { cohortId, groupId } = useParams<{ cohortId: string; groupId: string }>();
  const navigate = useNavigate();

  const { data, isLoading, error } = useQuery({
    queryKey: ['groupHealth', cohortId, groupId],
    queryFn: () => fetchGroupHealthDetail(cohortId!, groupId!),
    enabled: !!cohortId && !!groupId,
  });

  if (isLoading) {
    return (
      <Container size="lg" py="xl">
        <Stack gap="md">
          <Skeleton height={32} width={200} />
          <Skeleton height={48} width={320} />
          <Skeleton height={120} />
          <Skeleton height={240} />
          <Skeleton height={200} />
        </Stack>
      </Container>
    );
  }

  if (error || !data) {
    return (
      <Container size="lg" py="xl">
        <Alert color="red" title="Error">
          Failed to load group health detail. Make sure the API is running.
        </Alert>
      </Container>
    );
  }

  const { group, summary, sessions, participants, coachSurvey } = data;
  const attendancePct = Math.round(summary.attendanceRate * 100);

  return (
    <Container size="lg" py="xl">
      <Stack gap="xl">
        {/* Navigation */}
        <Group gap="xs">
          <Button variant="subtle" size="sm" style={{ paddingLeft: 0 }} onClick={() => navigate('/')}>
            Cohorts
          </Button>
          <Text c="dimmed">/</Text>
          <Button
            variant="subtle"
            size="sm"
            style={{ paddingLeft: 0 }}
            onClick={() => navigate(`/cohorts/${cohortId}/health`)}
          >
            {group.cohortName}
          </Button>
          <Text c="dimmed">/ {group.name}</Text>
        </Group>

        {/* Header */}
        <Stack gap="xs">
          <Group align="center" gap="sm">
            <Title order={1}>{group.name}</Title>
            <Badge color={RISK_COLOR[summary.riskLevel]} size="lg" variant="filled">
              {RISK_LABEL[summary.riskLevel]}
            </Badge>
          </Group>
          <Text c="dimmed">
            {group.coachName ? `Coach: ${group.coachName}` : 'No coach assigned'} &middot;{' '}
            {summary.participantCount} participants &middot; {sessions.length} sessions
          </Text>
          {summary.signals.length > 0 && (
            <Group gap="xs" mt={4}>
              {summary.signals.map((signal, i) => (
                <Badge key={i} color="orange" variant="light" size="sm">{signal}</Badge>
              ))}
            </Group>
          )}
        </Stack>

        {/* Summary cards */}
        <Grid>
          <Grid.Col span={{ base: 12, sm: 4 }}>
            <Card withBorder padding="md">
              <Text size="sm" c="dimmed" mb={4}>Group Attendance</Text>
              <Title order={3}>{attendancePct}%</Title>
              <Progress
                value={attendancePct}
                color={RISK_COLOR[summary.riskLevel]}
                mt="xs"
              />
            </Card>
          </Grid.Col>
          <Grid.Col span={{ base: 12, sm: 4 }}>
            <Card withBorder padding="md">
              <Text size="sm" c="dimmed" mb={4}>At-Risk Participants</Text>
              <Title order={3}>{summary.atRiskCount}</Title>
              <Text size="xs" c="dimmed">of {summary.participantCount} total</Text>
            </Card>
          </Grid.Col>
          <Grid.Col span={{ base: 12, sm: 4 }}>
            <Card withBorder padding="md">
              <Text size="sm" c="dimmed" mb={4}>Coach Survey</Text>
              <Title order={3}>{summary.coachEndpointScore?.toFixed(1) ?? '—'}</Title>
              <Text size="xs" c="dimmed">
                Midpoint: {summary.coachMidpointScore?.toFixed(1) ?? '—'}
              </Text>
            </Card>
          </Grid.Col>
        </Grid>

        <Divider />
        <SessionAttendanceMatrix sessions={sessions} participants={participants} />

        <Divider />
        <ParticipantBreakdownTable participants={participants} />

        <Divider />
        <CoachSurveyPanel coachSurvey={coachSurvey} />
      </Stack>
    </Container>
  );
}
