import { Title, Table, Badge, Text, Progress, Stack, Anchor } from '@mantine/core';
import { useNavigate, useParams } from 'react-router';
import type { CohortHealthSnapshot, RiskLevel } from '@medley-test/shared';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

type Props = {
  groups: CohortHealthSnapshot['groups'];
};

const RISK_COLOR: Record<RiskLevel, string> = {
  low: 'green',
  medium: 'yellow',
  high: 'red',
};

const BAR_COLOR: Record<RiskLevel, string> = {
  low: '#2f9e44',
  medium: '#f08c00',
  high: '#e03131',
};

export function GroupHealthTable({ groups }: Props) {
  const { cohortId } = useParams<{ cohortId: string }>();
  const navigate = useNavigate();

  const chartData = groups.map((g) => ({
    name: g.name,
    attendance: Math.round(g.attendanceRate * 100),
    risk: g.riskLevel,
  }));

  return (
    <Stack gap="md">
      <Title order={2}>Group Health</Title>

      <ResponsiveContainer width="100%" height={180}>
        <BarChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
          <XAxis dataKey="name" tick={{ fontSize: 12 }} />
          <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 12 }} />
          <Tooltip formatter={(v) => `${v}%`} />
          <Bar dataKey="attendance" name="Attendance">
            {chartData.map((entry, i) => (
              <Cell key={i} fill={BAR_COLOR[entry.risk as RiskLevel]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>

      <Table striped withTableBorder>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Group</Table.Th>
            <Table.Th>Coach</Table.Th>
            <Table.Th>Participants</Table.Th>
            <Table.Th style={{ width: 180 }}>Attendance</Table.Th>
            <Table.Th>Midpoint</Table.Th>
            <Table.Th>Endpoint</Table.Th>
            <Table.Th style={{ width: 80 }}>Risk</Table.Th>
            <Table.Th>Signals</Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {groups.map((g) => (
            <Table.Tr key={g.id}>
              <Table.Td>
                <Anchor
                  fw={500}
                  onClick={(e) => { e.preventDefault(); navigate(`/cohorts/${cohortId}/groups/${g.id}`); }}
                  style={{ cursor: 'pointer' }}
                >
                  {g.name}
                </Anchor>
              </Table.Td>
              <Table.Td>{g.coachName ?? '—'}</Table.Td>
              <Table.Td>{g.participantCount}</Table.Td>
              <Table.Td>
                <Progress
                  value={Math.round(g.attendanceRate * 100)}
                  color={RISK_COLOR[g.riskLevel]}
                  size="sm"
                  mb={2}
                />
                <Text size="xs">{Math.round(g.attendanceRate * 100)}%</Text>
              </Table.Td>
              <Table.Td>{g.midpointAverageScore?.toFixed(1) ?? '—'}</Table.Td>
              <Table.Td>{g.endpointAverageScore?.toFixed(1) ?? '—'}</Table.Td>
              <Table.Td>
                <Badge color={RISK_COLOR[g.riskLevel]} variant="light">
                  {g.riskLevel}
                </Badge>
              </Table.Td>
              <Table.Td>
                <Text size="xs" c="dimmed">
                  {g.signals.length ? g.signals.join(' · ') : 'None'}
                </Text>
              </Table.Td>
            </Table.Tr>
          ))}
        </Table.Tbody>
      </Table>
    </Stack>
  );
}
