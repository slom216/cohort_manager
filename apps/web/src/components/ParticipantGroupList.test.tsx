import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import type { ReactNode } from 'react';
import type { ParticipantSummary } from '@medley-test/shared';
import { ParticipantGroupList } from './ParticipantGroupList.js';

function Wrapper({ children }: { children: ReactNode }) {
  return <MantineProvider>{children}</MantineProvider>;
}

function makeParticipant(overrides: Partial<ParticipantSummary> = {}): ParticipantSummary {
  return {
    id: 'p1',
    name: 'Test User',
    status: 'active',
    role: 'Engineer',
    location: 'New York',
    timezone: 'ET',
    department: 'Engineering',
    groupName: 'Group A',
    cohortName: 'Test Cohort',
    attendanceRate: 0.9,
    attendedSessions: 7,
    partialSessions: 1,
    excusedAbsences: 0,
    unexcusedAbsences: 0,
    eligibleSessions: 8,
    midpointScore: 4.0,
    endpointScore: 4.0,
    riskLevel: 'low',
    signals: [],
    ...overrides,
  };
}

const PARTICIPANTS: ParticipantSummary[] = [
  makeParticipant({ id: 'p1', name: 'Alice', department: 'Engineering', location: 'New York' }),
  makeParticipant({ id: 'p2', name: 'Bob', department: 'Engineering', location: 'London' }),
  makeParticipant({ id: 'p3', name: 'Carol', department: 'Product', location: 'New York' }),
  makeParticipant({ id: 'p4', name: 'Dave', department: null, location: null }),
];

describe('ParticipantGroupList — groupKey="department"', () => {
  it('renders a card for each unique department', () => {
    render(
      <ParticipantGroupList participants={PARTICIPANTS} groupKey="department" emptyLabel="No Department" />,
      { wrapper: Wrapper },
    );
    expect(screen.getByText('Engineering')).toBeInTheDocument();
    expect(screen.getByText('Product')).toBeInTheDocument();
    expect(screen.getByText('No Department')).toBeInTheDocument();
  });

  it('renders all participant names', () => {
    render(
      <ParticipantGroupList participants={PARTICIPANTS} groupKey="department" emptyLabel="No Department" />,
      { wrapper: Wrapper },
    );
    expect(screen.getByText('Alice')).toBeInTheDocument();
    expect(screen.getByText('Bob')).toBeInTheDocument();
    expect(screen.getByText('Carol')).toBeInTheDocument();
    expect(screen.getByText('Dave')).toBeInTheDocument();
  });

  it('shows correct participant count badge for Engineering (2)', () => {
    render(
      <ParticipantGroupList participants={PARTICIPANTS} groupKey="department" emptyLabel="No Department" />,
      { wrapper: Wrapper },
    );
    expect(screen.getByText('2 participants')).toBeInTheDocument();
  });

  it('uses the emptyLabel for participants with null department', () => {
    render(
      <ParticipantGroupList participants={PARTICIPANTS} groupKey="department" emptyLabel="No Department" />,
      { wrapper: Wrapper },
    );
    expect(screen.getByText('No Department')).toBeInTheDocument();
  });

  it('renders nothing for an empty participants array', () => {
    const { container } = render(
      <ParticipantGroupList participants={[]} groupKey="department" emptyLabel="No Department" />,
      { wrapper: Wrapper },
    );
    expect(container.querySelector('table')).not.toBeInTheDocument();
  });
});

describe('ParticipantGroupList — groupKey="location"', () => {
  it('renders a card for each unique location', () => {
    render(
      <ParticipantGroupList participants={PARTICIPANTS} groupKey="location" emptyLabel="No Location" />,
      { wrapper: Wrapper },
    );
    expect(screen.getByText('New York')).toBeInTheDocument();
    expect(screen.getByText('London')).toBeInTheDocument();
    expect(screen.getByText('No Location')).toBeInTheDocument();
  });

  it('groups Alice and Carol under New York', () => {
    render(
      <ParticipantGroupList participants={PARTICIPANTS} groupKey="location" emptyLabel="No Location" />,
      { wrapper: Wrapper },
    );
    // New York has 2 participants
    expect(screen.getAllByText('2 participants').length).toBeGreaterThanOrEqual(1);
  });
});

describe('ParticipantGroupList — risk display', () => {
  it('shows risk badge for a high-risk participant', () => {
    const participants = [
      makeParticipant({ id: 'p1', name: 'High Risk User', riskLevel: 'high', department: 'Eng' }),
    ];
    render(
      <ParticipantGroupList participants={participants} groupKey="department" emptyLabel="No Department" />,
      { wrapper: Wrapper },
    );
    expect(screen.getByText('high')).toBeInTheDocument();
  });

  it('shows attendance percentage', () => {
    const participants = [
      makeParticipant({ id: 'p1', name: 'User', attendanceRate: 0.75, department: 'Eng' }),
    ];
    render(
      <ParticipantGroupList participants={participants} groupKey="department" emptyLabel="No Department" />,
      { wrapper: Wrapper },
    );
    // 75% appears in both the group header stat and the individual row
    expect(screen.getAllByText('75%').length).toBeGreaterThanOrEqual(1);
  });
});
