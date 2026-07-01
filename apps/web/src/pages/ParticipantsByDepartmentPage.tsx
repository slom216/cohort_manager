import { useQuery } from '@tanstack/react-query';
import {
  Container,
  Stack,
  Title,
  Text,
  Alert,
  Skeleton,
  SimpleGrid,
  Card,
} from '@mantine/core';
import { fetchAllParticipants } from '../api/participantsApi.js';
import { ParticipantGroupList } from '../components/ParticipantGroupList.js';

export function ParticipantsByDepartmentPage() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['participants'],
    queryFn: fetchAllParticipants,
  });

  if (isLoading) {
    return (
      <Container size="lg" py="xl">
        <Stack gap="md">
          <Skeleton height={40} width={320} />
          <Skeleton height={100} />
          <Skeleton height={200} />
          <Skeleton height={200} />
        </Stack>
      </Container>
    );
  }

  if (error || !data) {
    return (
      <Container size="lg" py="xl">
        <Alert color="red" title="Error">
          Failed to load participants. Make sure the API is running.
        </Alert>
      </Container>
    );
  }

  const departments = new Set(data.map((p) => p.department ?? 'No Department'));
  const atRiskCount = data.filter((p) => p.riskLevel !== 'low').length;
  const avgAttendance = data.length
    ? Math.round((data.reduce((sum, p) => sum + p.attendanceRate, 0) / data.length) * 100)
    : 0;

  return (
    <Container size="lg" py="xl">
      <Stack gap="xl">
        <Stack gap="xs">
          <Title order={1}>Participants by Department</Title>
          <Text c="dimmed">
            {data.length} participants across {departments.size} department{departments.size !== 1 ? 's' : ''}
          </Text>
        </Stack>

        <SimpleGrid cols={{ base: 1, sm: 3 }}>
          <Card withBorder padding="md">
            <Text size="sm" c="dimmed" mb={4}>Total Participants</Text>
            <Title order={3}>{data.length}</Title>
          </Card>
          <Card withBorder padding="md">
            <Text size="sm" c="dimmed" mb={4}>Avg Attendance</Text>
            <Title order={3}>{avgAttendance}%</Title>
          </Card>
          <Card withBorder padding="md">
            <Text size="sm" c="dimmed" mb={4}>At Risk</Text>
            <Title order={3} c={atRiskCount > 0 ? 'orange' : undefined}>{atRiskCount}</Title>
            <Text size="xs" c="dimmed">of {data.length} total</Text>
          </Card>
        </SimpleGrid>

        <ParticipantGroupList
          participants={data}
          groupKey="department"
          emptyLabel="No Department"
        />
      </Stack>
    </Container>
  );
}
