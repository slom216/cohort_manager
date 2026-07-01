import { useNavigate } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import {
  Container,
  Stack,
  Title,
  Text,
  Badge,
  Alert,
  Skeleton,
  Table,
  Anchor,
} from '@mantine/core';
import { fetchCohorts } from '../api/cohortHealthApi.js';
import type { CohortFormat } from '@medley-test/shared';

const FORMAT_LABEL: Record<CohortFormat, string> = {
  coach_led: 'Coach-led',
  peer_led: 'Peer-led',
};

export function CohortsPage() {
  const navigate = useNavigate();
  const { data, isLoading, error } = useQuery({
    queryKey: ['cohorts'],
    queryFn: fetchCohorts,
  });

  return (
    <Container size="lg" py="xl">
      <Stack gap="xl">
        <Stack gap="xs">
          <Title order={1}>Cohorts</Title>
          <Text c="dimmed">Select a cohort to view its health snapshot.</Text>
        </Stack>

        {isLoading && (
          <Stack gap="sm">
            <Skeleton height={40} />
            <Skeleton height={40} />
            <Skeleton height={40} />
          </Stack>
        )}

        {error && (
          <Alert color="red" title="Error">
            Failed to load cohorts. Make sure the API is running.
          </Alert>
        )}

        {data && data.length === 0 && (
          <Text c="dimmed">No cohorts found.</Text>
        )}

        {data && data.length > 0 && (
          <Table striped withTableBorder highlightOnHover>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Name</Table.Th>
                <Table.Th>Format</Table.Th>
                <Table.Th>Groups</Table.Th>
                <Table.Th>Participants</Table.Th>
                <Table.Th>Started</Table.Th>
                <Table.Th>Ended</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {data.map((cohort) => (
                <Table.Tr
                  key={cohort.id}
                  style={{ cursor: 'pointer' }}
                  onClick={() => navigate(`/cohorts/${cohort.id}/health`)}
                >
                  <Table.Td>
                    <Anchor
                      onClick={(e) => {
                        e.preventDefault();
                        navigate(`/cohorts/${cohort.id}/health`);
                      }}
                      fw={500}
                    >
                      {cohort.name}
                    </Anchor>
                  </Table.Td>
                  <Table.Td>
                    <Badge variant="light" color="blue" size="sm">
                      {FORMAT_LABEL[cohort.format]}
                    </Badge>
                  </Table.Td>
                  <Table.Td>{cohort.groupCount}</Table.Td>
                  <Table.Td>{cohort.participantCount}</Table.Td>
                  <Table.Td>{cohort.startedAt ?? '—'}</Table.Td>
                  <Table.Td>{cohort.endedAt ?? '—'}</Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        )}
      </Stack>
    </Container>
  );
}
