import { useState } from 'react';
import {
  Stack,
  Paper,
  Group,
  Text,
  Badge,
  Table,
  Anchor,
  SimpleGrid,
  Progress,
} from '@mantine/core';
import type { ParticipantSummary, RiskLevel } from '@medley-test/shared';
import { ParticipantDrawer, type ParticipantInsight } from './ParticipantDrawer.js';

type Props = {
  participants: ParticipantSummary[];
  groupKey: 'department' | 'location';
  emptyLabel: string;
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

function toInsight(p: ParticipantSummary): ParticipantInsight {
  return {
    id: p.id,
    name: p.name,
    status: p.status,
    role: p.role,
    location: p.location,
    timezone: p.timezone,
    department: p.department,
    attendanceRate: p.attendanceRate,
    attendedSessions: p.attendedSessions,
    partialSessions: p.partialSessions,
    excusedAbsences: p.excusedAbsences,
    unexcusedAbsences: p.unexcusedAbsences,
    midpointScore: p.midpointScore,
    endpointScore: p.endpointScore,
    riskLevel: p.riskLevel,
    signals: p.signals,
    groupName: p.groupName,
  };
}

type ParticipantGroup = {
  label: string;
  participants: ParticipantSummary[];
  avgAttendance: number;
  atRiskCount: number;
};

function buildGroups(participants: ParticipantSummary[], key: 'department' | 'location', emptyLabel: string): ParticipantGroup[] {
  const map = new Map<string, ParticipantSummary[]>();
  for (const p of participants) {
    const label = p[key] || emptyLabel;
    const list = map.get(label) ?? [];
    list.push(p);
    map.set(label, list);
  }
  return [...map.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([label, members]) => ({
      label,
      participants: members,
      avgAttendance: members.reduce((sum, p) => sum + p.attendanceRate, 0) / members.length,
      atRiskCount: members.filter((p) => p.riskLevel !== 'low').length,
    }));
}

function GroupCard({ group, onSelect }: { group: ParticipantGroup; onSelect: (p: ParticipantSummary) => void }) {
  const avgPct = Math.round(group.avgAttendance * 100);

  return (
    <Paper withBorder radius="md" p="md">
      <Stack gap="md">
        {/* Group header */}
        <Group justify="space-between" wrap="nowrap">
          <Group gap="sm">
            <Text fw={700} size="md">{group.label}</Text>
            <Badge variant="light" color="indigo" size="sm">
              {group.participants.length} participant{group.participants.length !== 1 ? 's' : ''}
            </Badge>
          </Group>
          <SimpleGrid cols={2} spacing="xl">
            <Stack gap={2} align="center">
              <Text size="xs" c="dimmed" tt="uppercase" fw={600}>Avg Attendance</Text>
              <Text fw={700} c={avgPct >= 80 ? 'green' : avgPct >= 60 ? 'yellow' : 'red'}>{avgPct}%</Text>
            </Stack>
            <Stack gap={2} align="center">
              <Text size="xs" c="dimmed" tt="uppercase" fw={600}>At Risk</Text>
              <Text fw={700} c={group.atRiskCount > 0 ? 'orange' : 'dimmed'}>
                {group.atRiskCount} / {group.participants.length}
              </Text>
            </Stack>
          </SimpleGrid>
        </Group>

        <Progress
          value={avgPct}
          color={avgPct >= 80 ? 'green' : avgPct >= 60 ? 'yellow' : 'red'}
          size="xs"
        />

        {/* Participant table */}
        <Table highlightOnHover withRowBorders={false} fz="sm">
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Name</Table.Th>
              <Table.Th>Role</Table.Th>
              <Table.Th>Group</Table.Th>
              <Table.Th>Status</Table.Th>
              <Table.Th>Attendance</Table.Th>
              <Table.Th>Risk</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {group.participants.map((p) => (
              <Table.Tr key={p.id}>
                <Table.Td>
                  <Anchor
                    size="sm"
                    fw={500}
                    onClick={() => onSelect(p)}
                    style={{ cursor: 'pointer' }}
                  >
                    {p.name}
                  </Anchor>
                </Table.Td>
                <Table.Td>
                  <Text size="sm" c="dimmed">{p.role ?? '—'}</Text>
                </Table.Td>
                <Table.Td>
                  <Text size="sm">{p.groupName}</Text>
                </Table.Td>
                <Table.Td>
                  <Badge size="xs" variant="light" color={STATUS_COLOR[p.status]}>
                    {p.status.replace('_', ' ')}
                  </Badge>
                </Table.Td>
                <Table.Td>
                  <Text
                    size="sm"
                    fw={600}
                    c={p.attendanceRate >= 0.8 ? 'green' : p.attendanceRate >= 0.6 ? 'yellow' : 'red'}
                  >
                    {Math.round(p.attendanceRate * 100)}%
                  </Text>
                </Table.Td>
                <Table.Td>
                  <Badge size="xs" color={RISK_COLOR[p.riskLevel]} variant="filled">
                    {p.riskLevel}
                  </Badge>
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Stack>
    </Paper>
  );
}

export function ParticipantGroupList({ participants, groupKey, emptyLabel }: Props) {
  const [selected, setSelected] = useState<ParticipantInsight | null>(null);
  const groups = buildGroups(participants, groupKey, emptyLabel);

  return (
    <>
      <Stack gap="md">
        {groups.map((group) => (
          <GroupCard
            key={group.label}
            group={group}
            onSelect={(p) => setSelected(toInsight(p))}
          />
        ))}
      </Stack>

      <ParticipantDrawer participant={selected} onClose={() => setSelected(null)} />
    </>
  );
}
