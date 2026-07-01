import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import type { ReactNode } from 'react';
import { ParticipantDrawer, type ParticipantInsight } from './ParticipantDrawer.js';

function Wrapper({ children }: { children: ReactNode }) {
  return <MantineProvider>{children}</MantineProvider>;
}

function makeInsight(overrides: Partial<ParticipantInsight> = {}): ParticipantInsight {
  return {
    id: 'p1',
    name: 'Alice Smith',
    status: 'active',
    role: 'Software Engineer',
    location: 'New York',
    timezone: 'ET',
    department: 'Engineering',
    attendanceRate: 0.875,
    attendedSessions: 6,
    partialSessions: 1,
    excusedAbsences: 0,
    unexcusedAbsences: 0,
    midpointScore: 4.0,
    endpointScore: 4.5,
    riskLevel: 'low',
    signals: [],
    groupName: 'Group A',
    ...overrides,
  };
}

describe('ParticipantDrawer', () => {
  it('renders nothing when participant is null', () => {
    render(<ParticipantDrawer participant={null} onClose={() => {}} />, { wrapper: Wrapper });
    expect(screen.queryByText('Alice Smith')).not.toBeInTheDocument();
  });

  it('renders the participant name when open', () => {
    render(<ParticipantDrawer participant={makeInsight()} onClose={() => {}} />, { wrapper: Wrapper });
    expect(screen.getByText('Alice Smith')).toBeInTheDocument();
  });

  it('renders the risk level badge', () => {
    render(
      <ParticipantDrawer participant={makeInsight({ riskLevel: 'medium' })} onClose={() => {}} />,
      { wrapper: Wrapper },
    );
    expect(screen.getByText('medium risk')).toBeInTheDocument();
  });

  it('renders high risk level badge correctly', () => {
    render(
      <ParticipantDrawer participant={makeInsight({ riskLevel: 'high' })} onClose={() => {}} />,
      { wrapper: Wrapper },
    );
    expect(screen.getByText('high risk')).toBeInTheDocument();
  });

  it('renders the group name badge', () => {
    render(
      <ParticipantDrawer participant={makeInsight({ groupName: 'Group B' })} onClose={() => {}} />,
      { wrapper: Wrapper },
    );
    expect(screen.getByText('Group B')).toBeInTheDocument();
  });

  it('renders — for null midpoint score', () => {
    render(
      <ParticipantDrawer participant={makeInsight({ midpointScore: null })} onClose={() => {}} />,
      { wrapper: Wrapper },
    );
    expect(screen.getAllByText('—').length).toBeGreaterThanOrEqual(1);
  });

  it('renders — for both null scores', () => {
    render(
      <ParticipantDrawer participant={makeInsight({ midpointScore: null, endpointScore: null })} onClose={() => {}} />,
      { wrapper: Wrapper },
    );
    expect(screen.getAllByText('—').length).toBeGreaterThanOrEqual(2);
  });

  it('renders formatted survey scores when present', () => {
    render(
      <ParticipantDrawer participant={makeInsight({ midpointScore: 3.5, endpointScore: 4.0 })} onClose={() => {}} />,
      { wrapper: Wrapper },
    );
    expect(screen.getByText('3.5 / 5')).toBeInTheDocument();
    expect(screen.getByText('4.0 / 5')).toBeInTheDocument();
  });

  it('renders attended sessions count', () => {
    render(
      <ParticipantDrawer participant={makeInsight({ attendedSessions: 7 })} onClose={() => {}} />,
      { wrapper: Wrapper },
    );
    expect(screen.getByText('7')).toBeInTheDocument();
  });

  it('renders risk signals', () => {
    const signals = ['Attendance below 75% (60%)', '1 unexcused absence'];
    render(
      <ParticipantDrawer participant={makeInsight({ signals })} onClose={() => {}} />,
      { wrapper: Wrapper },
    );
    expect(screen.getByText('Attendance below 75% (60%)')).toBeInTheDocument();
    expect(screen.getByText('1 unexcused absence')).toBeInTheDocument();
  });

  it('does not render Risk Signals section when signals array is empty', () => {
    render(
      <ParticipantDrawer participant={makeInsight({ signals: [] })} onClose={() => {}} />,
      { wrapper: Wrapper },
    );
    expect(screen.queryByText('Risk Signals')).not.toBeInTheDocument();
  });

  it('calls onClose when the drawer close button is clicked', () => {
    const onClose = vi.fn();
    render(
      <ParticipantDrawer participant={makeInsight()} onClose={onClose} />,
      { wrapper: Wrapper },
    );
    // Mantine CloseButton has no accessible name in jsdom; target it by class
    const closeButton = document.querySelector('button.mantine-Drawer-close') as HTMLElement;
    expect(closeButton).not.toBeNull();
    fireEvent.click(closeButton);
    expect(onClose).toHaveBeenCalled();
  });
});
