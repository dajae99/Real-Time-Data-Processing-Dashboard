import { describe, it, expect } from 'vitest';
import {
  generateDataPoint,
  generateBatch,
  deriveServerStatus,
  validateDataPoint,
} from '../../utils/dataGenerator';

describe('generateDataPoint', () => {
  it('produces a valid data point', () => {
    const point = generateDataPoint('srv-1');
    expect(validateDataPoint(point)).toBe(true);
    expect(point.serverId).toBe('srv-1');
  });

  it('generates unique IDs', () => {
    const a = generateDataPoint('srv-1');
    const b = generateDataPoint('srv-1');
    expect(a.id).not.toBe(b.id);
  });

  it('keeps CPU within 0-100', () => {
    // Generate many points to exercise random walk
    for (let i = 0; i < 100; i++) {
      const point = generateDataPoint('srv-1');
      expect(point.cpu).toBeGreaterThanOrEqual(0);
      expect(point.cpu).toBeLessThanOrEqual(100);
    }
  });
});

describe('generateBatch', () => {
  it('generates one point per server', () => {
    const batch = generateBatch();
    expect(batch.length).toBe(6); // SERVERS.length
    const serverIds = new Set(batch.map((p) => p.serverId));
    expect(serverIds.size).toBe(6);
  });
});

describe('deriveServerStatus', () => {
  it('returns healthy for normal values', () => {
    const point = generateDataPoint('srv-1');
    // Override to known-safe values
    Object.assign(point, { cpu: 30, latency: 50, errorRate: 1 });
    expect(deriveServerStatus(point)).toBe('healthy');
  });

  it('returns critical for extreme CPU', () => {
    const point = generateDataPoint('srv-1');
    Object.assign(point, { cpu: 95, latency: 50, errorRate: 1 });
    expect(deriveServerStatus(point)).toBe('critical');
  });
});

describe('validateDataPoint', () => {
  it('rejects null', () => {
    expect(validateDataPoint(null)).toBe(false);
  });

  it('rejects missing fields', () => {
    expect(validateDataPoint({ id: 'test' })).toBe(false);
  });

  it('rejects out-of-range CPU', () => {
    const point = generateDataPoint('srv-1');
    (point as any).cpu = 150;
    expect(validateDataPoint(point)).toBe(false);
  });
});
