import {
  Drawer,
  Stack,
  Group,
  Text,
  Badge,
  Divider,
  Progress,
  SimpleGrid,
} from '@mantine/core';
import type { RiskLevel } from '@medley-test/shared';

export type ParticipantInsight = {
  id: string;
  name: string;
  status: 'active' | 'inactive' | 'left_company';
  role: string | null;
  location: string | null;
  timezone: string | null;
  department: string | null;
  attendanceRate: number;
  attendedSessions: number;
  partialSessions: number;
  excusedAbsences: number;
  unexcusedAbsences: number;
  midpointScore: number | null;
  endpointScore: number | null;
  riskLevel: RiskLevel;
  signals: string[];
  groupName?: string;
};

type Props = {
  participant: ParticipantInsight | null;
  onClose: () => void;
};

const RISK_COLOR: Record<RiskLevel, string> = {
  low: 'green',
  medium: 'yellow',
  high: 'red',
};

const STATUS_COLOR = {
  active: 'blue',
  inactive: 'gray',
  left_company: 'dark',
} as const;

function scoreColor(score: number | null) {
  if (score === null) return 'gray';
  if (score <= 2.5) return 'red';
  if (score <= 3.5) return 'yellow';
  return 'green';
}

function MetaRow({ label, value }: { label: string; value: string | null | undefined }) {
  if (!value) return null;
  return (
    <Group gap="xs" wrap="nowrap">
      <Text size="sm" c="dimmed" style={{ minWidth: 90 }}>{label}</Text>
      <Text size="sm">{value}</Text>
    </Group>
  );
}

function ScoreTile({ label, score }: { label: string; score: number | null }) {
  return (
    <Stack gap={4} align="center">
      <Text size="xs" c="dimmed" tt="uppercase" fw={600}>{label}</Text>
      {score !== null ? (
        <Badge color={scoreColor(score)} size="lg" variant="light">
          {score.toFixed(1)} / 5
        </Badge>
      ) : (
        <Text size="sm" c="dimmed">—</Text>
      )}
    </Stack>
  );
}

function ScoreTrend({ mid, end }: { mid: number | null; end: number | null }) {
  if (mid === null || end === null) return null;
  const diff = end - mid;
  const color = diff > 0.2 ? 'green' : diff < -0.2 ? 'red' : 'gray';
  const label = diff > 0.2 ? '↑ improving' : diff < -0.2 ? '↓ declining' : '→ flat';
  return (
    <Text size="xs" c={color} ta="center">{label}</Text>
  );
}

export function ParticipantDrawer({ participant: p, onClose }: Props) {
  const attendancePct = p ? Math.round(p.attendanceRate * 100) : 0;

  return (
    <Drawer
      opened={p !== null}
      onClose={onClose}
      title={p?.name ?? ''}
      position="right"
      size="sm"
      padding="lg"
    >
      {p && (
        <Stack gap="lg">
          {/* Status + risk */}
          <Group gap="xs">
            <Badge color={STATUS_COLOR[p.status]} variant="light">
              {p.status.replace('_', ' ')}
            </Badge>
            <Badge color={RISK_COLOR[p.riskLevel]} variant="filled">
              {p.riskLevel} risk
            </Badge>
            {p.groupName && (
              <Badge color="indigo" variant="outline">{p.groupName}</Badge>
            )}
          </Group>

          {/* Profile metadata */}
          {(p.role || p.department || p.location || p.timezone) && (
            <>
              <Stack gap={6}>
                <MetaRow label="Role" value={p.role} />
                <MetaRow label="Department" value={p.department} />
                <MetaRow label="Location" value={p.location} />
                <MetaRow label="Timezone" value={p.timezone} />
              </Stack>
              <Divider />
            </>
          )}

          {/* Attendance */}
          <Stack gap="sm">
            <Text fw={600} size="sm">Attendance</Text>
            <Group justify="space-between">
              <Text size="sm" c="dimmed">Overall rate</Text>
              <Text size="sm" fw={600}>{attendancePct}%</Text>
            </Group>
            <Progress
              value={attendancePct}
              color={RISK_COLOR[p.riskLevel]}
              size="md"
            />
            <SimpleGrid cols={4} spacing="xs">
              {[
                { label: 'Attended', value: p.attendedSessions, color: 'green' },
                { label: 'Partial', value: p.partialSessions, color: 'yellow' },
                { label: 'Excused', value: p.excusedAbsences, color: 'gray' },
                { label: 'Unexcused', value: p.unexcusedAbsences, color: p.unexcusedAbsences >= 2 ? 'red' : 'dark' },
              ].map(({ label, value, color }) => (
                <Stack key={label} gap={2} align="center">
                  <Text size="lg" fw={700} c={color}>{value}</Text>
                  <Text size="xs" c="dimmed" ta="center">{label}</Text>
                </Stack>
              ))}
            </SimpleGrid>
          </Stack>

          <Divider />

          {/* Survey scores */}
          <Stack gap="sm">
            <Text fw={600} size="sm">Survey Scores</Text>
            <Group justify="space-around">
              <ScoreTile label="Midpoint" score={p.midpointScore} />
              <Text c="dimmed" style={{ alignSelf: 'center' }}>→</Text>
              <ScoreTile label="Endpoint" score={p.endpointScore} />
            </Group>
            <ScoreTrend mid={p.midpointScore} end={p.endpointScore} />
          </Stack>

          {/* Risk signals */}
          {p.signals.length > 0 && (
            <>
              <Divider />
              <Stack gap="xs">
                <Text fw={600} size="sm">Risk Signals</Text>
                {p.signals.map((signal, i) => (
                  <Group key={i} gap="xs" wrap="nowrap">
                    <Text size="xs" c="orange">•</Text>
                    <Text size="sm">{signal}</Text>
                  </Group>
                ))}
              </Stack>
            </>
          )}
        </Stack>
      )}
    </Drawer>
  );
}
