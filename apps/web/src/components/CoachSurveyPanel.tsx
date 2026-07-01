import { Title, Card, Grid, Text, Badge, Stack } from '@mantine/core';
import type { GroupHealthDetail } from '@medley-test/shared';

type Props = {
  coachSurvey: GroupHealthDetail['coachSurvey'];
};

function ScoreCard({
  phase,
  score,
  text,
}: {
  phase: string;
  score: number | null;
  text: string | null;
}) {
  return (
    <Card withBorder padding="md">
      <Text size="sm" fw={600} mb="xs">{phase}</Text>
      <Text size="xl" fw={700} mb="xs">
        {score !== null ? (
          <Badge
            color={score <= 2.5 ? 'red' : score <= 3.5 ? 'yellow' : 'green'}
            size="xl"
            variant="light"
          >
            {score.toFixed(1)} / 5.0
          </Badge>
        ) : (
          '—'
        )}
      </Text>
      {text ? (
        <Text size="sm" c="dimmed" style={{ fontStyle: 'italic' }}>
          "{text}"
        </Text>
      ) : (
        <Text size="sm" c="dimmed">No written response.</Text>
      )}
    </Card>
  );
}

export function CoachSurveyPanel({ coachSurvey }: Props) {
  return (
    <Stack gap="sm">
      <Title order={3}>Coach Survey</Title>
      <Grid>
        <Grid.Col span={{ base: 12, sm: 6 }}>
          <ScoreCard phase="Midpoint" score={coachSurvey.midpointScore} text={coachSurvey.midpointText} />
        </Grid.Col>
        <Grid.Col span={{ base: 12, sm: 6 }}>
          <ScoreCard phase="Endpoint" score={coachSurvey.endpointScore} text={coachSurvey.endpointText} />
        </Grid.Col>
      </Grid>
    </Stack>
  );
}
