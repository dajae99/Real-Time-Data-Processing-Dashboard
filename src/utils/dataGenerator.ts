import type { DataPoint, ServerInfo } from '../types';
import { SERVERS, THRESHOLDS } from './constants';

// ─── Deterministic Pseudo-random ────────────────────────────────────────────
// Seeded random lets us reproduce data patterns for testing while still
// producing realistic-looking variance.

let seed = Date.now();
function seededRandom(): number {
  seed = (seed * 16807 + 0) % 2147483647;
  return (seed - 1) / 2147483646;
}

// ─── Realistic Value Generation ─────────────────────────────────────────────
// Each metric uses a base value with gaussian-ish noise to simulate
// real server telemetry patterns (e.g., CPU tends to hover around a mean
// with occasional spikes).

function gaussianNoise(mean: number, stddev: number): number {
  // Box-Muller transform for normally-distributed values
  const u1 = seededRandom();
  const u2 = seededRandom();
  const z = Math.sqrt(-2 * Math.log(u1 || 0.001)) * Math.cos(2 * Math.PI * u2);
  return mean + z * stddev;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

// Per-server state to create correlated time-series (a server with high CPU
// will tend to stay high for a few ticks, not jump randomly each second).
const serverState: Record<string, { cpu: number; memory: number; latency: number }> = {};

function getServerState(serverId: string) {
  if (!serverState[serverId]) {
    serverState[serverId] = {
      cpu: 30 + seededRandom() * 30,
      memory: 40 + seededRandom() * 20,
      latency: 50 + seededRandom() * 50,
    };
  }
  return serverState[serverId];
}

let counter = 0;

export function generateDataPoint(serverId: string): DataPoint {
  const state = getServerState(serverId);

  // Random walk with mean reversion — values drift but pull back toward baseline
  state.cpu = clamp(state.cpu + gaussianNoise(0, 5) + (45 - state.cpu) * 0.05, 0, 100);
  state.memory = clamp(state.memory + gaussianNoise(0, 3) + (55 - state.memory) * 0.03, 0, 100);
  state.latency = clamp(state.latency + gaussianNoise(0, 15) + (100 - state.latency) * 0.04, 5, 800);

  // Occasional spike simulation (~5% chance)
  if (seededRandom() < 0.05) {
    state.cpu = clamp(state.cpu + 20 + seededRandom() * 15, 0, 100);
    state.latency = clamp(state.latency * (1.5 + seededRandom()), 5, 800);
  }

  const requests = clamp(gaussianNoise(500, 100), 50, 2000);
  const errorRate = clamp(
    gaussianNoise(state.cpu > 80 ? 8 : 2, state.cpu > 80 ? 4 : 1.5),
    0,
    50
  );
  const throughput = clamp(gaussianNoise(50, 15) * (1 - state.cpu / 200), 1, 150);

  return {
    id: `dp-${Date.now()}-${counter++}`,
    timestamp: Date.now(),
    serverId,
    cpu: round(state.cpu, 1),
    memory: round(state.memory, 1),
    requests: Math.round(requests),
    latency: round(state.latency, 1),
    errorRate: round(errorRate, 2),
    throughput: round(throughput, 1),
  };
}

export function generateBatch(): DataPoint[] {
  return SERVERS.map((server) => generateDataPoint(server.id));
}

// ─── Server Health ──────────────────────────────────────────────────────────
// Derives health from the latest data point for that server.

export function deriveServerStatus(point: DataPoint): ServerInfo['status'] {
  if (
    point.cpu > THRESHOLDS.cpu.critical ||
    point.latency > THRESHOLDS.latency.critical ||
    point.errorRate > THRESHOLDS.errorRate.critical
  ) {
    return 'critical';
  }
  if (
    point.cpu > THRESHOLDS.cpu.warning ||
    point.latency > THRESHOLDS.latency.warning ||
    point.errorRate > THRESHOLDS.errorRate.warning
  ) {
    return 'warning';
  }
  return 'healthy';
}

// ─── Validation ─────────────────────────────────────────────────────────────

export function validateDataPoint(point: unknown): point is DataPoint {
  if (!point || typeof point !== 'object') return false;
  const p = point as Record<string, unknown>;
  return (
    typeof p.id === 'string' &&
    typeof p.timestamp === 'number' &&
    typeof p.serverId === 'string' &&
    typeof p.cpu === 'number' && p.cpu >= 0 && p.cpu <= 100 &&
    typeof p.memory === 'number' && p.memory >= 0 && p.memory <= 100 &&
    typeof p.requests === 'number' && p.requests >= 0 &&
    typeof p.latency === 'number' && p.latency >= 0 &&
    typeof p.errorRate === 'number' && p.errorRate >= 0 &&
    typeof p.throughput === 'number' && p.throughput >= 0
  );
}

function round(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}
