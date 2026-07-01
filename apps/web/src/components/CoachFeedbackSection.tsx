import { Title, Stack, Card, Grid, Text, Badge, Group } from '@mantine/core';
import type { CohortHealthSnapshot, RiskLevel } from '@medley-test/shared';

type Props = {
  groups: CohortHealthSnapshot['groups'];
};

const SCORE_COLOR = (score: number | null) => {
  if (score === null) return 'gray';
  if (score <= 2.5) return 'red';
  if (score <= 3.5) return 'yellow';
  return 'green';
};

const RISK_COLOR: Record<RiskLevel, string> = {
  low: 'green',
  medium: 'yellow',
  high: 'red',
};

function PhaseQuote({
  label,
  score,
  text,
}: {
  label: string;
  score: number | null;
  text: string | null;
}) {
  return (
    <Stack gap={6}>
      <Group gap="xs" align="center">
        <Text size="xs" fw={600} tt="uppercase" c="dimmed">{label}</Text>
        {score !== null ? (
          <Badge color={SCORE_COLOR(score)} size="sm" variant="light">
            {score.toFixed(1)} / 5
          </Badge>
        ) : (
          <Text size="xs" c="dimmed">—</Text>
        )}
      </Group>
      {text ? (
        <Text size="sm" c="dimmed" style={{ fontStyle: 'italic', lineHeight: 1.55 }}>
          &ldquo;{text}&rdquo;
        </Text>
      ) : (
        <Text size="sm" c="dimmed">No written response.</Text>
      )}
    </Stack>
  );
}

export function CoachFeedbackSection({ groups }: Props) {
  const withSurveys = groups.filter(
    (g) =>
      g.midpointAverageScore !== null ||
      g.endpointAverageScore !== null ||
      g.coachMidpointText !== null ||
      g.coachEndpointText !== null,
  );

  if (withSurveys.length === 0) return null;

  return (
    <Stack gap="md">
      <Title order={2}>Coach Feedback</Title>
      <Grid>
        {withSurveys.map((g) => (
          <Grid.Col key={g.id} span={{ base: 12, md: 6 }}>
            <Card withBorder padding="md" h="100%">
              <Stack gap="sm">
                <Group justify="space-between" align="flex-start">
                  <Stack gap={2}>
                    <Text fw={600}>{g.name}</Text>
                    <Text size="xs" c="dimmed">{g.coachName ?? 'No coach assigned'}</Text>
                  </Stack>
                  <Badge color={RISK_COLOR[g.riskLevel]} variant="light" size="sm">
                    {g.riskLevel}
                  </Badge>
                </Group>

                <PhaseQuote
                  label="Midpoint"
                  score={g.midpointAverageScore}
                  text={g.coachMidpointText}
                />

                {(g.endpointAverageScore !== null || g.coachEndpointText !== null) && (
                  <PhaseQuote
                    label="Endpoint"
                    score={g.endpointAverageScore}
                    text={g.coachEndpointText}
                  />
                )}
              </Stack>
            </Card>
          </Grid.Col>
        ))}
      </Grid>
    </Stack>
  );
}
