import type { FilterConfig, ServerInfo, SortConfig } from '../types';

// ─── Server Configuration ───────────────────────────────────────────────────
// Simulating a multi-region deployment with 6 servers.

export const SERVERS: ServerInfo[] = [
  { id: 'srv-1', name: 'US-East-1', region: 'us-east', status: 'healthy' },
  { id: 'srv-2', name: 'US-West-2', region: 'us-west', status: 'healthy' },
  { id: 'srv-3', name: 'EU-West-1', region: 'eu-west', status: 'healthy' },
  { id: 'srv-4', name: 'EU-Central-1', region: 'eu-central', status: 'healthy' },
  { id: 'srv-5', name: 'AP-Southeast-1', region: 'ap-southeast', status: 'healthy' },
  { id: 'srv-6', name: 'AP-Northeast-1', region: 'ap-northeast', status: 'healthy' },
];

// ─── Dashboard Defaults ─────────────────────────────────────────────────────

export const DEFAULT_UPDATE_INTERVAL = 1000; // 1 second
export const DEFAULT_MAX_DATA_POINTS = 200;  // rolling window
export const CHART_VISIBLE_POINTS = 60;      // last 60 points shown on chart
export const TABLE_ROW_HEIGHT = 44;          // px, for virtualized list
export const TABLE_VISIBLE_ROWS = 12;

export const DEFAULT_FILTER: FilterConfig = {
  serverIds: SERVERS.map((s) => s.id),
  minCpu: 0,
  maxCpu: 100,
  minLatency: 0,
  maxLatency: 1000,
  timeRangeSeconds: 300, // 5 minutes
};

export const DEFAULT_SORT: SortConfig = {
  field: 'timestamp',
  direction: 'desc',
};

// ─── Metric Thresholds ──────────────────────────────────────────────────────
// Used for color coding and server health status.

export const THRESHOLDS = {
  cpu: { warning: 70, critical: 90 },
  memory: { warning: 75, critical: 90 },
  latency: { warning: 200, critical: 500 },
  errorRate: { warning: 5, critical: 15 },
} as const;

// ─── Colors ─────────────────────────────────────────────────────────────────

export const STATUS_COLORS = {
  healthy: '#10b981',
  warning: '#f59e0b',
  critical: '#ef4444',
} as const;

export const CHART_COLORS = {
  cpu: '#6366f1',
  memory: '#8b5cf6',
  latency: '#f59e0b',
  requests: '#10b981',
  errorRate: '#ef4444',
  throughput: '#06b6d4',
} as const;
