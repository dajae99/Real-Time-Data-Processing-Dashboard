// ─── Domain Types ───────────────────────────────────────────────────────────
// These types model the real-time data pipeline: raw data points flow in,
// get aggregated into metrics, and are displayed through various views.

export interface DataPoint {
  id: string;
  timestamp: number;
  serverId: string;
  cpu: number;        // 0-100 percentage
  memory: number;     // 0-100 percentage
  requests: number;   // requests per second
  latency: number;    // milliseconds
  errorRate: number;  // 0-100 percentage
  throughput: number; // MB/s
}

export interface AggregatedMetrics {
  avgCpu: number;
  avgMemory: number;
  totalRequests: number;
  avgLatency: number;
  avgErrorRate: number;
  avgThroughput: number;
  peakCpu: number;
  peakMemory: number;
  peakLatency: number;
  dataPointCount: number;
}

export interface ServerInfo {
  id: string;
  name: string;
  region: string;
  status: 'healthy' | 'warning' | 'critical';
}

// ─── Filter & Sort ──────────────────────────────────────────────────────────

export type SortField = keyof Pick<
  DataPoint,
  'timestamp' | 'cpu' | 'memory' | 'requests' | 'latency' | 'errorRate' | 'throughput'
>;

export type SortDirection = 'asc' | 'desc';

export interface FilterConfig {
  serverIds: string[];
  minCpu: number;
  maxCpu: number;
  minLatency: number;
  maxLatency: number;
  timeRangeSeconds: number; // how far back to look
}

export interface SortConfig {
  field: SortField;
  direction: SortDirection;
}

// ─── Dashboard State ────────────────────────────────────────────────────────

export type StreamStatus = 'idle' | 'running' | 'paused' | 'error';

export interface DashboardState {
  dataPoints: DataPoint[];
  servers: ServerInfo[];
  filter: FilterConfig;
  sort: SortConfig;
  streamStatus: StreamStatus;
  updateInterval: number; // ms between data updates
  maxDataPoints: number;  // rolling window size
  error: string | null;
  lastUpdated: number | null;
}

// ─── Reducer Actions ────────────────────────────────────────────────────────
// Discriminated union ensures exhaustive handling in the reducer.

export type DashboardAction =
  | { type: 'ADD_DATA_POINTS'; payload: DataPoint[] }
  | { type: 'SET_FILTER'; payload: Partial<FilterConfig> }
  | { type: 'SET_SORT'; payload: SortConfig }
  | { type: 'SET_STREAM_STATUS'; payload: StreamStatus }
  | { type: 'SET_UPDATE_INTERVAL'; payload: number }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'CLEAR_DATA' }
  | { type: 'UPDATE_SERVER_STATUS'; payload: { serverId: string; status: ServerInfo['status'] } };

// ─── Chart Types ────────────────────────────────────────────────────────────

export interface ChartDataPoint {
  timestamp: number;
  label: string;
  cpu: number;
  memory: number;
  latency: number;
  requests: number;
  errorRate: number;
}

export type MetricKey = 'cpu' | 'memory' | 'latency' | 'requests' | 'errorRate' | 'throughput';
