const { computeDowntimeMs, uptimePercent, computeMttrMs } = require('../../src/services/metricsService');
const { canTransition } = require('../../src/services/incidentService');

const H = 3600000;
const t0 = new Date('2026-01-10T00:00:00Z');
const t = (h) => new Date(t0.getTime() + h * H);

describe('computeDowntimeMs', () => {
  test('sums non-overlapping incidents', () => {
    const inc = [
      { startedAt: t(1), resolvedAt: t(2) },
      { startedAt: t(5), resolvedAt: t(8) },
    ];
    expect(computeDowntimeMs(inc, t(0), t(24))).toBe(4 * H);
  });
  test('merges overlapping incidents (no double counting)', () => {
    const inc = [
      { startedAt: t(1), resolvedAt: t(5) },
      { startedAt: t(3), resolvedAt: t(6) },
    ];
    expect(computeDowntimeMs(inc, t(0), t(24))).toBe(5 * H);
  });
  test('clamps to the window and treats unresolved as ongoing', () => {
    const inc = [
      { startedAt: t(-10), resolvedAt: t(2) },
      { startedAt: t(20), resolvedAt: null },
    ];
    expect(computeDowntimeMs(inc, t(0), t(24))).toBe(2 * H + 4 * H);
  });
  test('returns 0 for no incidents', () => {
    expect(computeDowntimeMs([], t(0), t(24))).toBe(0);
  });
});

describe('uptimePercent', () => {
  test('computes percentage to 2 decimals', () => {
    expect(uptimePercent(H, 100 * H)).toBe(99);
    expect(uptimePercent(0, 10 * H)).toBe(100);
    expect(uptimePercent(20 * H, 10 * H)).toBe(0);
  });
});

describe('computeMttrMs', () => {
  test('averages resolution time, null when empty', () => {
    expect(computeMttrMs([])).toBeNull();
    expect(
      computeMttrMs([
        { startedAt: t(0), resolvedAt: t(2) },
        { startedAt: t(0), resolvedAt: t(4) },
      ])
    ).toBe(3 * H);
  });
});

describe('canTransition', () => {
  test('allows forward moves and reopening, blocks resolved->open', () => {
    expect(canTransition('open', 'investigating')).toBe(true);
    expect(canTransition('identified', 'resolved')).toBe(true);
    expect(canTransition('resolved', 'investigating')).toBe(true);
    expect(canTransition('resolved', 'open')).toBe(false);
    expect(canTransition('identified', 'open')).toBe(false);
  });
});
