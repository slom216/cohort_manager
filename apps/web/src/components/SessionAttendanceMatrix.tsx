import { Title, Table, Badge, Text, Stack, Tooltip } from '@mantine/core';
import type { GroupHealthDetail, AttendanceCellStatus } from '@medley-test/shared';

type Props = {
  sessions: GroupHealthDetail['sessions'];
  participants: GroupHealthDetail['participants'];
};

const CELL_COLOR: Record<AttendanceCellStatus, string> = {
  attended: 'green',
  partially_attended: 'yellow',
  absent_excused: 'orange',
  absent_unexcused: 'red',
  not_applicable: 'gray',
};

const CELL_LABEL: Record<AttendanceCellStatus, string> = {
  attended: 'Attended',
  partially_attended: 'Partial',
  absent_excused: 'Excused',
  absent_unexcused: 'Unexcused',
  not_applicable: 'N/A',
};

const CELL_SYMBOL: Record<AttendanceCellStatus, string> = {
  attended: '✓',
  partially_attended: '½',
  absent_excused: 'E',
  absent_unexcused: '✗',
  not_applicable: '—',
};

function Legend() {
  return (
    <Text size="xs" c="dimmed">
      {Object.entries(CELL_LABEL).map(([key, label]) => (
        <span key={key} style={{ marginRight: 12 }}>
          <Badge color={CELL_COLOR[key as AttendanceCellStatus]} size="xs" variant="light">
            {CELL_SYMBOL[key as AttendanceCellStatus]}
          </Badge>{' '}
          {label}
        </span>
      ))}
    </Text>
  );
}

export function SessionAttendanceMatrix({ sessions, participants }: Props) {
  return (
    <Stack gap="sm">
      <Title order={3}>Attendance Matrix</Title>
      <Legend />
      <div style={{ overflowX: 'auto' }}>
        <Table withTableBorder withColumnBorders style={{ minWidth: 400 }}>
          <Table.Thead>
            <Table.Tr>
              <Table.Th style={{ minWidth: 140 }}>Participant</Table.Th>
              {sessions.map((s) => (
                <Table.Th key={s.id} style={{ textAlign: 'center', minWidth: 56 }}>
                  <Tooltip label={s.scheduledAt.slice(0, 10)} withArrow>
                    <span>S{s.sessionNumber}</span>
                  </Tooltip>
                </Table.Th>
              ))}
              <Table.Th style={{ textAlign: 'center' }}>Rate</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {participants.map((p) => (
              <Table.Tr key={p.id}>
                <Table.Td>
                  <Text size="sm" fw={p.status !== 'active' ? 400 : 500} c={p.status !== 'active' ? 'dimmed' : undefined}>
                    {p.name}
                    {p.status !== 'active' && (
                      <Text span size="xs" c="dimmed"> ({p.status.replace('_', ' ')})</Text>
                    )}
                  </Text>
                </Table.Td>
                {p.sessionAttendance.map((sa) => (
                  <Table.Td key={sa.sessionId} style={{ textAlign: 'center', padding: '4px 8px' }}>
                    <Tooltip label={CELL_LABEL[sa.status]} withArrow>
                      <Badge
                        color={CELL_COLOR[sa.status]}
                        variant={sa.status === 'not_applicable' ? 'outline' : 'light'}
                        size="sm"
                        style={{ cursor: 'default', minWidth: 28 }}
                      >
                        {CELL_SYMBOL[sa.status]}
                      </Badge>
                    </Tooltip>
                  </Table.Td>
                ))}
                <Table.Td style={{ textAlign: 'center' }}>
                  <Text size="sm" fw={500} c={p.attendanceRate < 0.75 ? 'red' : p.attendanceRate < 0.85 ? 'yellow' : 'green'}>
                    {Math.round(p.attendanceRate * 100)}%
                  </Text>
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
          <Table.Tfoot>
            <Table.Tr>
              <Table.Td fw={600}>Session total</Table.Td>
              {sessions.map((s) => (
                <Table.Td key={s.id} style={{ textAlign: 'center' }}>
                  <Text size="xs" c="dimmed">
                    {s.attendedCount + s.partialCount}/{s.attendedCount + s.partialCount + s.absentCount}
                  </Text>
                </Table.Td>
              ))}
              <Table.Td />
            </Table.Tr>
          </Table.Tfoot>
        </Table>
      </div>
    </Stack>
  );
}
