import { describe, it, expect } from 'vitest';
import {
  filterDataPoints,
  sortDataPoints,
  aggregateMetrics,
  toCSV,
  formatNumber,
} from '../../utils/transforms';
import type { DataPoint, FilterConfig, SortConfig } from '../../types';

// ─── Test Fixtures ──────────────────────────────────────────────────────────

function makePoint(overrides: Partial<DataPoint> = {}): DataPoint {
  return {
    id: 'dp-1',
    timestamp: Date.now(),
    serverId: 'srv-1',
    cpu: 50,
    memory: 60,
    requests: 500,
    latency: 100,
    errorRate: 2,
    throughput: 45,
    ...overrides,
  };
}

const defaultFilter: FilterConfig = {
  serverIds: ['srv-1', 'srv-2'],
  minCpu: 0,
  maxCpu: 100,
  minLatency: 0,
  maxLatency: 1000,
  timeRangeSeconds: 300,
};

// ─── filterDataPoints ───────────────────────────────────────────────────────

describe('filterDataPoints', () => {
  it('returns all points when no filters are restrictive', () => {
    const points = [makePoint(), makePoint({ id: 'dp-2' })];
    const result = filterDataPoints(points, defaultFilter);
    expect(result).toHaveLength(2);
  });

  it('filters by server ID', () => {
    const points = [
      makePoint({ serverId: 'srv-1' }),
      makePoint({ serverId: 'srv-3', id: 'dp-2' }),
    ];
    const result = filterDataPoints(points, defaultFilter);
    expect(result).toHaveLength(1);
    expect(result[0].serverId).toBe('srv-1');
  });

  it('filters by CPU range', () => {
    const points = [
      makePoint({ cpu: 30 }),
      makePoint({ cpu: 80, id: 'dp-2' }),
    ];
    const filter = { ...defaultFilter, minCpu: 50, maxCpu: 100 };
    const result = filterDataPoints(points, filter);
    expect(result).toHaveLength(1);
    expect(result[0].cpu).toBe(80);
  });

  it('filters by time range', () => {
    const now = Date.now();
    const points = [
      makePoint({ timestamp: now }),
      makePoint({ timestamp: now - 600_000, id: 'dp-2' }), // 10 min ago
    ];
    const result = filterDataPoints(points, defaultFilter);
    expect(result).toHaveLength(1);
  });

  it('returns empty array for empty input', () => {
    expect(filterDataPoints([], defaultFilter)).toEqual([]);
  });
});

// ─── sortDataPoints ─────────────────────────────────────────────────────────

describe('sortDataPoints', () => {
  it('sorts ascending by CPU', () => {
    const points = [makePoint({ cpu: 80 }), makePoint({ cpu: 20, id: 'dp-2' })];
    const sort: SortConfig = { field: 'cpu', direction: 'asc' };
    const result = sortDataPoints(points, sort);
    expect(result[0].cpu).toBe(20);
    expect(result[1].cpu).toBe(80);
  });

  it('sorts descending by latency', () => {
    const points = [
      makePoint({ latency: 50 }),
      makePoint({ latency: 200, id: 'dp-2' }),
    ];
    const sort: SortConfig = { field: 'latency', direction: 'desc' };
    const result = sortDataPoints(points, sort);
    expect(result[0].latency).toBe(200);
  });

  it('does not mutate the original array', () => {
    const points = [makePoint({ cpu: 80 }), makePoint({ cpu: 20, id: 'dp-2' })];
    const sort: SortConfig = { field: 'cpu', direction: 'asc' };
    sortDataPoints(points, sort);
    expect(points[0].cpu).toBe(80); // unchanged
  });
});

// ─── aggregateMetrics ───────────────────────────────────────────────────────

describe('aggregateMetrics', () => {
  it('returns zeroed metrics for empty input', () => {
    const result = aggregateMetrics([]);
    expect(result.avgCpu).toBe(0);
    expect(result.dataPointCount).toBe(0);
  });

  it('computes correct averages', () => {
    const points = [makePoint({ cpu: 40 }), makePoint({ cpu: 60, id: 'dp-2' })];
    const result = aggregateMetrics(points);
    expect(result.avgCpu).toBe(50);
    expect(result.dataPointCount).toBe(2);
  });

  it('tracks peak values', () => {
    const points = [
      makePoint({ cpu: 40, latency: 100 }),
      makePoint({ cpu: 90, latency: 300, id: 'dp-2' }),
    ];
    const result = aggregateMetrics(points);
    expect(result.peakCpu).toBe(90);
    expect(result.peakLatency).toBe(300);
  });
});

// ─── toCSV ──────────────────────────────────────────────────────────────────

describe('toCSV', () => {
  it('generates valid CSV with headers', () => {
    const points = [makePoint()];
    const csv = toCSV(points);
    const lines = csv.split('\n');
    expect(lines[0]).toContain('ID');
    expect(lines[0]).toContain('CPU %');
    expect(lines).toHaveLength(2); // header + 1 row
  });

  it('returns only headers for empty input', () => {
    const csv = toCSV([]);
    const lines = csv.split('\n');
    expect(lines).toHaveLength(1);
  });
});

// ─── formatNumber ───────────────────────────────────────────────────────────

describe('formatNumber', () => {
  it('formats thousands', () => {
    expect(formatNumber(1500)).toBe('1.5K');
  });

  it('formats millions', () => {
    expect(formatNumber(2_500_000)).toBe('2.5M');
  });

  it('keeps small numbers as-is', () => {
    expect(formatNumber(42)).toBe('42.0');
  });
});
