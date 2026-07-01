import { Title, Accordion, Text, Stack, List } from '@mantine/core';
import type { CohortHealthSnapshot } from '@medley-test/shared';

type Props = {
  methodology: CohortHealthSnapshot['methodology'];
};

export function MethodologyPanel({ methodology }: Props) {
  return (
    <Stack gap="md">
      <Title order={2}>Methodology</Title>
      <Accordion variant="separated">
        <Accordion.Item value="attendance">
          <Accordion.Control>Attendance Weighting</Accordion.Control>
          <Accordion.Panel>
            <List size="sm" spacing={4}>
              {Object.entries(methodology.attendanceWeighting).map(([key, val]) => (
                <List.Item key={key}>
                  <Text span fw={500}>{key.replace(/_/g, ' ')}</Text>: {val}
                </List.Item>
              ))}
            </List>
          </Accordion.Panel>
        </Accordion.Item>

        <Accordion.Item value="risk">
          <Accordion.Control>Risk Rules</Accordion.Control>
          <Accordion.Panel>
            <List size="sm" spacing={4}>
              {methodology.riskRules.map((rule, i) => (
                <List.Item key={i}>{rule}</List.Item>
              ))}
            </List>
          </Accordion.Panel>
        </Accordion.Item>

        <Accordion.Item value="exclusions">
          <Accordion.Control>Exclusions</Accordion.Control>
          <Accordion.Panel>
            <List size="sm" spacing={4}>
              {methodology.exclusions.map((exc, i) => (
                <List.Item key={i}>{exc}</List.Item>
              ))}
            </List>
          </Accordion.Panel>
        </Accordion.Item>
      </Accordion>
    </Stack>
  );
}
