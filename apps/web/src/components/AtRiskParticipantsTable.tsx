import { useState } from 'react';
import { Title, Table, Badge, Text, Stack, Anchor } from '@mantine/core';
import type { CohortHealthSnapshot, RiskLevel } from '@medley-test/shared';
import { ParticipantDrawer, type ParticipantInsight } from './ParticipantDrawer.js';

type Props = {
  participants: CohortHealthSnapshot['participants'];
};

const RISK_COLOR: Record<RiskLevel, string> = {
  low: 'green',
  medium: 'yellow',
  high: 'red',
};

export function AtRiskParticipantsTable({ participants }: Props) {
  const [selected, setSelected] = useState<ParticipantInsight | null>(null);

  const atRisk = [...participants]
    .filter((p) => p.riskLevel !== 'low')
    .sort((a, b) => (b.riskLevel === 'high' ? 1 : 0) - (a.riskLevel === 'high' ? 1 : 0));

  function toInsight(p: CohortHealthSnapshot['participants'][number]): ParticipantInsight {
    return {
      id: p.id,
      name: p.name,
      groupName: p.groupName,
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
      midpointScore: p.midpointAverageScore,
      endpointScore: p.endpointAverageScore,
      riskLevel: p.riskLevel,
      signals: p.signals,
    };
  }

  function changeColor(change: number | null) {
    if (change === null) return 'inherit';
    if (change > 0) return 'green';
    if (change < 0) return 'red';
    return 'inherit';
  }

  function changeLabel(change: number | null) {
    if (change === null) return '—';
    return change > 0 ? `+${change.toFixed(2)}` : change.toFixed(2);
  }

  if (atRisk.length === 0) {
    return (
      <Stack gap="md">
        <Title order={2}>At-Risk Participants</Title>
        <Text c="dimmed">No participants flagged as medium or high risk.</Text>
      </Stack>
    );
  }

  return (
    <>
      <Stack gap="md">
        <Title order={2}>At-Risk Participants ({atRisk.length})</Title>
        <Table striped withTableBorder>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Name</Table.Th>
              <Table.Th>Group</Table.Th>
              <Table.Th style={{ width: 120 }}>Status</Table.Th>
              <Table.Th>Attendance</Table.Th>
              <Table.Th>Unexcused</Table.Th>
              <Table.Th>Midpoint</Table.Th>
              <Table.Th>Endpoint</Table.Th>
              <Table.Th>Change</Table.Th>
              <Table.Th style={{ width: 120 }}>Risk</Table.Th>
              <Table.Th>Signals</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {atRisk.map((p) => (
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
                <Table.Td>{p.groupName}</Table.Td>
                <Table.Td>
                  <Badge
                    color={p.status === 'active' ? 'blue' : p.status === 'inactive' ? 'gray' : 'dark'}
                    variant="light"
                    size="sm"
                  >
                    {p.status.replace('_', ' ')}
                  </Badge>
                </Table.Td>
                <Table.Td>{Math.round(p.attendanceRate * 100)}%</Table.Td>
                <Table.Td>
                  <Text c={p.unexcusedAbsences >= 2 ? 'red' : undefined}>{p.unexcusedAbsences}</Text>
                </Table.Td>
                <Table.Td>{p.midpointAverageScore?.toFixed(1) ?? '—'}</Table.Td>
                <Table.Td>
                  <Text c={p.endpointAverageScore !== null && p.endpointAverageScore <= 2.5 ? 'red' : undefined}>
                    {p.endpointAverageScore?.toFixed(1) ?? '—'}
                  </Text>
                </Table.Td>
                <Table.Td>
                  <Text c={changeColor(p.changeInAverageScore)}>
                    {changeLabel(p.changeInAverageScore)}
                  </Text>
                </Table.Td>
                <Table.Td>
                  <Badge color={RISK_COLOR[p.riskLevel]} variant="filled" size="sm">
                    {p.riskLevel}
                  </Badge>
                </Table.Td>
                <Table.Td>
                  <Text size="xs" c="dimmed">{p.signals.join(' · ')}</Text>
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
