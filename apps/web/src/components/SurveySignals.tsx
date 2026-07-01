import { Title, Card, Grid, Text, Badge, Stack } from '@mantine/core';
import type { CohortHealthSnapshot } from '@medley-test/shared';

type Props = {
  signals: CohortHealthSnapshot['surveySignals'];
};

const TREND_COLOR = {
  improving: 'green',
  flat: 'gray',
  declining: 'red',
  unknown: 'gray',
} as const;

function ScoreCard({
  label,
  midpoint,
  endpoint,
  trend,
}: {
  label: string;
  midpoint: number | null;
  endpoint: number | null;
  trend: string;
}) {
  const change = endpoint !== null && midpoint !== null ? endpoint - midpoint : null;
  const changePercent = change !== null && midpoint !== null && midpoint !== 0 ? (change / midpoint) * 100 : null;
  return (
    <Card withBorder padding="md">
      <Text size="sm" fw={600} mb="xs">{label}</Text>
      <Grid>
        <Grid.Col span={4}>
          <Text size="xs" c="dimmed">Midpoint</Text>
          <Text size="lg" fw={700}>{midpoint?.toFixed(2) ?? '—'}</Text>
        </Grid.Col>
        <Grid.Col span={4}>
          <Text size="xs" c="dimmed">Endpoint</Text>
          <Text size="lg" fw={700}>{endpoint?.toFixed(2) ?? '—'}</Text>
        </Grid.Col>
        <Grid.Col span={4}>
          <Text size="xs" c="dimmed">Change</Text>
          <Text
            size="lg"
            fw={700}
            style={{ color: change !== null ? (change > 0 ? 'green' : change < 0 ? 'red' : 'inherit') : 'inherit' }}
          >
            {change !== null ? (change > 0 ? `+${change.toFixed(2)}` : change.toFixed(2)) : '—'}
            {changePercent !== null ? ` (${changePercent > 0 ? '+' : ''}${changePercent.toFixed(1)}%)` : ''}
          </Text>
        </Grid.Col>
      </Grid>
      <Badge
        color={TREND_COLOR[trend as keyof typeof TREND_COLOR]}
        variant="light"
        mt="sm"
        size="sm"
      >
        {trend}
      </Badge>
    </Card>
  );
}

export function SurveySignals({ signals }: Props) {
  return (
    <Stack gap="md">
      <Title order={2}>Survey Signals</Title>
      <Grid>
        <Grid.Col span={{ base: 12, sm: 6 }}>
          <ScoreCard
            label="Participant Surveys"
            midpoint={signals.participantMidpointAverage}
            endpoint={signals.participantEndpointAverage}
            trend={signals.participantTrend}
          />
        </Grid.Col>
        <Grid.Col span={{ base: 12, sm: 6 }}>
          <ScoreCard
            label="Coach Surveys"
            midpoint={signals.coachMidpointAverage}
            endpoint={signals.coachEndpointAverage}
            trend={signals.coachTrend}
          />
        </Grid.Col>
      </Grid>
    </Stack>
  );
}
