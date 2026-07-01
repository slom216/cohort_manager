import { useState } from 'react';
import { Title, Table, Badge, Text, Stack, Progress, Anchor } from '@mantine/core';
import type { GroupHealthDetail, RiskLevel } from '@medley-test/shared';
import { ParticipantDrawer, type ParticipantInsight } from './ParticipantDrawer.js';

type Props = {
  participants: GroupHealthDetail['participants'];
};

const RISK_COLOR: Record<RiskLevel, string> = {
  low: 'green',
  medium: 'yellow',
  high: 'red',
};

export function ParticipantBreakdownTable({ participants }: Props) {
  const [selected, setSelected] = useState<ParticipantInsight | null>(null);

  const sorted = [...participants].sort((a, b) => {
    const order = { high: 0, medium: 1, low: 2 };
    return order[a.riskLevel] - order[b.riskLevel];
  });

  function toInsight(p: GroupHealthDetail['participants'][number]): ParticipantInsight {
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
    };
  }

  return (
    <>
      <Stack gap="sm">
        <Title order={3}>Participant Breakdown</Title>
        <Table striped withTableBorder>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Name</Table.Th>
              <Table.Th>Status</Table.Th>
              <Table.Th style={{ width: 160 }}>Attendance</Table.Th>
              <Table.Th>Attended</Table.Th>
              <Table.Th>Partial</Table.Th>
              <Table.Th>Excused</Table.Th>
              <Table.Th>Unexcused</Table.Th>
              <Table.Th>Midpoint</Table.Th>
              <Table.Th>Endpoint</Table.Th>
              <Table.Th style={{ width: 90 }}>Risk</Table.Th>
              <Table.Th>Signals</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {sorted.map((p) => (
              <Table.Tr key={p.id}>
                <Table.Td>
                  <Anchor
                    size="sm"
                    fw={500}
                    onClick={() => setSelected(toInsight(p))}
                    style={{ cursor: 'pointer' }}
                  >
                    {p.name}
                  </Anchor>
                </Table.Td>
                <Table.Td>
                  <Badge
                    size="sm"
                    variant="light"
                    color={p.status === 'active' ? 'blue' : p.status === 'inactive' ? 'gray' : 'dark'}
                  >
                    {p.status.replace('_', ' ')}
                  </Badge>
                </Table.Td>
                <Table.Td>
                  <Progress
                    value={Math.round(p.attendanceRate * 100)}
                    color={RISK_COLOR[p.riskLevel]}
                    size="sm"
                    mb={2}
                  />
                  <Text size="xs">{Math.round(p.attendanceRate * 100)}%</Text>
                </Table.Td>
                <Table.Td>{p.attendedSessions}</Table.Td>
                <Table.Td>{p.partialSessions}</Table.Td>
                <Table.Td>{p.excusedAbsences}</Table.Td>
                <Table.Td>
                  <Text c={p.unexcusedAbsences >= 2 ? 'red' : undefined}>{p.unexcusedAbsences}</Text>
                </Table.Td>
                <Table.Td>{p.midpointScore?.toFixed(1) ?? '—'}</Table.Td>
                <Table.Td>
                  <Text c={p.endpointScore !== null && p.endpointScore <= 2.5 ? 'red' : undefined}>
                    {p.endpointScore?.toFixed(1) ?? '—'}
                  </Text>
                </Table.Td>
                <Table.Td>
                  <Badge color={RISK_COLOR[p.riskLevel]} variant="filled" size="sm">
                    {p.riskLevel}
                  </Badge>
                </Table.Td>
                <Table.Td>
                  <Text size="xs" c="dimmed">
                    {p.signals.length ? p.signals.join(' · ') : 'None'}
                  </Text>
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Stack>

      <ParticipantDrawer participant={selected} onClose={() => setSelected(null)} />
    </>
  );
}
