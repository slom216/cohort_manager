import { describe, it, expect } from 'vitest';
import {
  computeAttendanceRate,
  computeParticipantRisk,
  computeParticipantSignals,
  computeGroupRisk,
  computeGroupSignals,
  computeTrend,
  computeCohortStatus,
} from './risk.js';

describe('computeAttendanceRate', () => {
  it('returns 1 when there are no eligible sessions', () => {
    expect(computeAttendanceRate(0, 0, 0)).toBe(1);
  });

  it('returns 1 for perfect full attendance', () => {
    expect(computeAttendanceRate(8, 0, 8)).toBe(1);
  });

  it('weights partial sessions at 0.5', () => {
    // 6 full + 2 partial out of 8 = (6 + 1) / 8 = 0.875
    expect(computeAttendanceRate(6, 2, 8)).toBeCloseTo(0.875);
  });

  it('returns 0 when all sessions are missed', () => {
    expect(computeAttendanceRate(0, 0, 8)).toBe(0);
  });

  it('handles only partial sessions', () => {
    // 4 partial out of 8 = 2 / 8 = 0.25
    expect(computeAttendanceRate(0, 4, 8)).toBeCloseTo(0.25);
  });
});

describe('computeParticipantRisk', () => {
  describe('high risk', () => {
    it('triggers when attendance rate is below 60%', () => {
      expect(computeParticipantRisk(0.59, 0, null, null)).toBe('high');
    });

    it('does not trigger at exactly 60%', () => {
      expect(computeParticipantRisk(0.6, 0, null, null)).not.toBe('high');
    });

    it('triggers with 2 unexcused absences', () => {
      expect(computeParticipantRisk(0.9, 2, null, null)).toBe('high');
    });

    it('triggers with more than 2 unexcused absences', () => {
      expect(computeParticipantRisk(0.9, 3, null, null)).toBe('high');
    });

    it('triggers when endpoint score is exactly 2.5', () => {
      expect(computeParticipantRisk(0.9, 0, 2.5, 4)).toBe('high');
    });

    it('triggers when endpoint score is below 2.5', () => {
      expect(computeParticipantRisk(0.9, 0, 2.0, 4)).toBe('high');
    });

    it('does not trigger when endpoint score is above 2.5', () => {
      expect(computeParticipantRisk(0.9, 0, 2.6, 4)).not.toBe('high');
    });

    it('does not trigger when endpoint score is null', () => {
      expect(computeParticipantRisk(0.9, 0, null, null)).not.toBe('high');
    });
  });

  describe('medium risk', () => {
    it('triggers when attendance is exactly 60%', () => {
      expect(computeParticipantRisk(0.6, 0, null, null)).toBe('medium');
    });

    it('triggers when attendance is between 60% and 75%', () => {
      expect(computeParticipantRisk(0.74, 0, null, null)).toBe('medium');
    });

    it('does not trigger at exactly 75%', () => {
      expect(computeParticipantRisk(0.75, 0, null, null)).toBe('low');
    });

    it('triggers with exactly 1 unexcused absence and good attendance', () => {
      expect(computeParticipantRisk(0.9, 1, null, null)).toBe('medium');
    });

    it('triggers when endpoint drops exactly 1 point from midpoint', () => {
      expect(computeParticipantRisk(0.9, 0, 3.0, 4.0)).toBe('medium');
    });

    it('triggers when endpoint drops more than 1 point', () => {
      expect(computeParticipantRisk(0.9, 0, 2.0, 4.0)).toBe('high'); // below 2.5 → high
    });

    it('does not trigger for a score drop less than 1', () => {
      expect(computeParticipantRisk(0.9, 0, 3.1, 4.0)).toBe('low');
    });
  });

  describe('low risk', () => {
    it('returns low for a healthy participant with scores', () => {
      expect(computeParticipantRisk(0.9, 0, 4.0, 4.0)).toBe('low');
    });

    it('returns low for a healthy participant without scores', () => {
      expect(computeParticipantRisk(0.9, 0, null, null)).toBe('low');
    });

    it('returns low at exactly 75% attendance', () => {
      expect(computeParticipantRisk(0.75, 0, null, null)).toBe('low');
    });

    it('returns low at 100% attendance with no absences', () => {
      expect(computeParticipantRisk(1.0, 0, 5.0, 5.0)).toBe('low');
    });
  });
});

describe('computeGroupRisk', () => {
  describe('high risk', () => {
    it('triggers when group attendance is below 70%', () => {
      expect(computeGroupRisk(0.69, 0, 10, null, null)).toBe('high');
    });

    it('does not trigger at exactly 70%', () => {
      expect(computeGroupRisk(0.7, 0, 10, null, null)).not.toBe('high');
    });

    it('triggers when 35% or more participants are at risk', () => {
      expect(computeGroupRisk(0.85, 4, 10, null, null)).toBe('high'); // 40%
    });

    it('does not trigger at 30% at-risk ratio', () => {
      expect(computeGroupRisk(0.85, 3, 10, null, null)).not.toBe('high'); // 30%
    });

    it('triggers when coach endpoint score is exactly 2.5', () => {
      expect(computeGroupRisk(0.85, 0, 10, 2.5, 4)).toBe('high');
    });

    it('triggers when coach endpoint score is below 2.5', () => {
      expect(computeGroupRisk(0.85, 0, 10, 2.0, 4)).toBe('high');
    });

    it('handles empty group without dividing by zero', () => {
      expect(computeGroupRisk(0.85, 0, 0, null, null)).toBe('low');
    });
  });

  describe('medium risk', () => {
    it('triggers when group attendance is exactly 70%', () => {
      expect(computeGroupRisk(0.7, 0, 10, null, null)).toBe('medium');
    });

    it('triggers when group attendance is between 70% and 80%', () => {
      expect(computeGroupRisk(0.75, 0, 10, null, null)).toBe('medium');
    });

    it('does not trigger at exactly 80% attendance', () => {
      expect(computeGroupRisk(0.8, 0, 10, null, null)).toBe('low');
    });

    it('triggers when exactly 20% of participants are at risk', () => {
      expect(computeGroupRisk(0.85, 2, 10, null, null)).toBe('medium'); // 20%
    });

    it('triggers when coach score drops exactly 0.75 from midpoint', () => {
      expect(computeGroupRisk(0.85, 0, 10, 3.25, 4.0)).toBe('medium'); // drop of 0.75
    });

    it('does not trigger for a coach drop less than 0.75', () => {
      expect(computeGroupRisk(0.85, 0, 10, 3.3, 4.0)).toBe('low'); // drop of 0.7
    });
  });

  describe('low risk', () => {
    it('returns low for a healthy group', () => {
      expect(computeGroupRisk(0.9, 0, 10, 4.0, 4.0)).toBe('low');
    });

    it('returns low with no coach scores', () => {
      expect(computeGroupRisk(0.9, 0, 10, null, null)).toBe('low');
    });
  });
});

describe('computeTrend', () => {
  it('returns unknown when midpoint is null', () => {
    expect(computeTrend(null, 4.0)).toBe('unknown');
  });

  it('returns unknown when endpoint is null', () => {
    expect(computeTrend(4.0, null)).toBe('unknown');
  });

  it('returns unknown when both are null', () => {
    expect(computeTrend(null, null)).toBe('unknown');
  });

  it('returns improving when endpoint exceeds midpoint by more than 0.2', () => {
    expect(computeTrend(3.5, 3.8)).toBe('improving'); // diff = 0.3
  });

  it('returns declining when endpoint is more than 0.2 below midpoint', () => {
    expect(computeTrend(4.0, 3.7)).toBe('declining'); // diff = -0.3
  });

  it('returns flat when the difference is within ±0.2', () => {
    expect(computeTrend(4.0, 4.1)).toBe('flat');  // diff = 0.1
    expect(computeTrend(4.0, 3.9)).toBe('flat');  // diff = -0.1
    expect(computeTrend(4.0, 4.0)).toBe('flat');  // diff = 0
  });

  it('returns flat for a diff just inside the ±0.2 boundary', () => {
    expect(computeTrend(4.0, 4.19)).toBe('flat');  // diff = 0.19
    expect(computeTrend(4.0, 3.81)).toBe('flat');  // diff = -0.19
  });
});

describe('computeParticipantSignals', () => {
  it('returns an empty array for a healthy active participant', () => {
    expect(computeParticipantSignals(0.9, 0, 4, 4, 'active')).toEqual([]);
  });

  it('includes an attendance signal when rate is below 75%', () => {
    const signals = computeParticipantSignals(0.7, 0, null, null, 'active');
    expect(signals).toContain('Attendance below 75% (70%)');
  });

  it('does not include an attendance signal at exactly 75%', () => {
    const signals = computeParticipantSignals(0.75, 0, null, null, 'active');
    expect(signals.some((s) => s.startsWith('Attendance below'))).toBe(false);
  });

  it('reports the exact count for 2 or more unexcused absences', () => {
    expect(computeParticipantSignals(0.9, 3, null, null, 'active'))
      .toContain('3 unexcused absences');
  });

  it('uses singular form for exactly 1 unexcused absence', () => {
    expect(computeParticipantSignals(0.9, 1, null, null, 'active'))
      .toContain('1 unexcused absence');
  });

  it('includes a decline signal when endpoint drops 1 or more from midpoint', () => {
    // midpoint=4.5, endpoint=3.0 → dropped 1.5 points
    expect(computeParticipantSignals(0.9, 0, 4.5, 3.0, 'active'))
      .toContain('Endpoint survey score declined from midpoint');
  });

  it('does not include a decline signal for a drop less than 1', () => {
    const signals = computeParticipantSignals(0.9, 0, 3.5, 4.0, 'active');
    expect(signals).not.toContain('Endpoint survey score declined from midpoint');
  });

  it('includes a low score signal when endpoint is at or below 2.5', () => {
    expect(computeParticipantSignals(0.9, 0, null, 2.5, 'active'))
      .toContain('Endpoint survey score below healthy threshold');
  });

  it('includes an inactive status signal', () => {
    expect(computeParticipantSignals(0.9, 0, null, null, 'inactive'))
      .toContain('Inactive participant');
  });

  it('includes a left company signal', () => {
    expect(computeParticipantSignals(0.9, 0, null, null, 'left_company'))
      .toContain('Participant left the company');
  });

  it('can include multiple signals at once', () => {
    const signals = computeParticipantSignals(0.5, 2, null, null, 'inactive');
    expect(signals).toContain('Attendance below 75% (50%)');
    expect(signals).toContain('2 unexcused absences');
    expect(signals).toContain('Inactive participant');
    expect(signals).toHaveLength(3);
  });
});

describe('computeGroupSignals', () => {
  it('returns an empty array for a healthy group', () => {
    expect(computeGroupSignals(0.9, 0, 4, 4)).toEqual([]);
  });

  it('includes an attendance signal when rate is below 80%', () => {
    expect(computeGroupSignals(0.75, 0, null, null))
      .toContain('Group attendance below 80% (75%)');
  });

  it('does not include an attendance signal at exactly 80%', () => {
    const signals = computeGroupSignals(0.8, 0, null, null);
    expect(signals.some((s) => s.startsWith('Group attendance'))).toBe(false);
  });

  it('uses singular for 1 at-risk participant', () => {
    expect(computeGroupSignals(0.9, 1, null, null))
      .toContain('1 at-risk participant');
  });

  it('uses plural for multiple at-risk participants', () => {
    expect(computeGroupSignals(0.9, 3, null, null))
      .toContain('3 at-risk participants');
  });

  it('includes a coach decline signal when score drops 0.75 or more', () => {
    expect(computeGroupSignals(0.9, 0, 3.0, 4.0))
      .toContain('Coach feedback declining from midpoint to endpoint');
  });

  it('does not include a coach decline signal for a drop less than 0.75', () => {
    const signals = computeGroupSignals(0.9, 0, 3.3, 4.0);
    expect(signals).not.toContain('Coach feedback declining from midpoint to endpoint');
  });

  it('includes a low coach score signal when endpoint is at or below 2.5', () => {
    expect(computeGroupSignals(0.9, 0, 2.5, null))
      .toContain('Coach feedback below healthy threshold');
  });
});

describe('computeCohortStatus', () => {
  it('returns healthy when all groups are low risk', () => {
    expect(computeCohortStatus([{ riskLevel: 'low' }, { riskLevel: 'low' }])).toBe('healthy');
  });

  it('returns watch when at least one group is medium risk', () => {
    expect(computeCohortStatus([{ riskLevel: 'low' }, { riskLevel: 'medium' }])).toBe('watch');
  });

  it('returns at_risk when at least one group is high risk', () => {
    expect(computeCohortStatus([{ riskLevel: 'medium' }, { riskLevel: 'high' }])).toBe('at_risk');
  });

  it('returns healthy for an empty group list', () => {
    expect(computeCohortStatus([])).toBe('healthy');
  });

  it('at_risk takes priority over watch', () => {
    expect(computeCohortStatus([
      { riskLevel: 'high' },
      { riskLevel: 'medium' },
      { riskLevel: 'low' },
    ])).toBe('at_risk');
  });
});
