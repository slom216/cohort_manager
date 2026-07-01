import { Grid, Card, Text, Title, Progress } from '@mantine/core';
import type { CohortHealthSnapshot } from '@medley-test/shared';

type Props = {
  summary: CohortHealthSnapshot['summary'];
};

export function CohortSummaryCards({ summary }: Props) {
  const attendancePct = Math.round(summary.attendanceRate * 100);

  return (
    <Grid>
      <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
        <Card withBorder padding="md">
          <Text size="sm" c="dimmed" mb={4}>Overall Attendance</Text>
          <Title order={3}>{attendancePct}%</Title>
          <Progress
            value={attendancePct}
            color={attendancePct >= 80 ? 'green' : attendancePct >= 70 ? 'yellow' : 'red'}
            mt="xs"
          />
        </Card>
      </Grid.Col>

      <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
        <Card withBorder padding="md">
          <Text size="sm" c="dimmed" mb={4}>At-Risk Participants</Text>
          <Title order={3}>{summary.atRiskParticipantCount}</Title>
          <Text size="xs" c="dimmed">medium or high risk</Text>
        </Card>
      </Grid.Col>

      <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
        <Card withBorder padding="md">
          <Text size="sm" c="dimmed" mb={4}>At-Risk Groups</Text>
          <Title order={3}>{summary.atRiskGroupCount}</Title>
          <Text size="xs" c="dimmed">medium or high risk</Text>
        </Card>
      </Grid.Col>

      <Grid.Col span={{ base: 12, sm: 6, md: 3 }}>
        <Card withBorder padding="md">
          <Text size="sm" c="dimmed" mb={4}>Survey Score Trend</Text>
          <Title order={3}>
            {summary.endpointAverageScore?.toFixed(1) ?? '—'}
          </Title>
          <Text size="xs" c="dimmed">
            Midpoint: {summary.midpointAverageScore?.toFixed(1) ?? '—'}
          </Text>
        </Card>
      </Grid.Col>
    </Grid>
  );
}
