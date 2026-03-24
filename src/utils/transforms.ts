import type {
  AggregatedMetrics,
  ChartDataPoint,
  DataPoint,
  FilterConfig,
  SortConfig,
} from '../types';

// ─── Pure Transformation Functions ──────────────────────────────────────────
// All functions here are pure — no side effects, no mutations.
// They're designed to be used inside useMemo for memoized computation.

export function filterDataPoints(
  points: DataPoint[],
  filter: FilterConfig
): DataPoint[] {
  const now = Date.now();
  const cutoff = now - filter.timeRangeSeconds * 1000;

  return points.filter(
    (p) =>
      filter.serverIds.includes(p.serverId) &&
      p.cpu >= filter.minCpu &&
      p.cpu <= filter.maxCpu &&
      p.latency >= filter.minLatency &&
      p.latency <= filter.maxLatency &&
      p.timestamp >= cutoff
  );
}

export function sortDataPoints(
  points: DataPoint[],
  sort: SortConfig
): DataPoint[] {
  // Spread to avoid mutating the source array
  return [...points].sort((a, b) => {
    const aVal = a[sort.field];
    const bVal = b[sort.field];
    const multiplier = sort.direction === 'asc' ? 1 : -1;
    return (aVal - bVal) * multiplier;
  });
}

export function aggregateMetrics(points: DataPoint[]): AggregatedMetrics {
  if (points.length === 0) {
    return {
      avgCpu: 0,
      avgMemory: 0,
      totalRequests: 0,
      avgLatency: 0,
      avgErrorRate: 0,
      avgThroughput: 0,
      peakCpu: 0,
      peakMemory: 0,
      peakLatency: 0,
      dataPointCount: 0,
    };
  }

  const sum = points.reduce(
    (acc, p) => ({
      cpu: acc.cpu + p.cpu,
      memory: acc.memory + p.memory,
      requests: acc.requests + p.requests,
      latency: acc.latency + p.latency,
      errorRate: acc.errorRate + p.errorRate,
      throughput: acc.throughput + p.throughput,
      peakCpu: Math.max(acc.peakCpu, p.cpu),
      peakMemory: Math.max(acc.peakMemory, p.memory),
      peakLatency: Math.max(acc.peakLatency, p.latency),
    }),
    {
      cpu: 0, memory: 0, requests: 0, latency: 0,
      errorRate: 0, throughput: 0,
      peakCpu: 0, peakMemory: 0, peakLatency: 0,
    }
  );

  const n = points.length;
  return {
    avgCpu: round(sum.cpu / n, 1),
    avgMemory: round(sum.memory / n, 1),
    totalRequests: sum.requests,
    avgLatency: round(sum.latency / n, 1),
    avgErrorRate: round(sum.errorRate / n, 2),
    avgThroughput: round(sum.throughput / n, 1),
    peakCpu: round(sum.peakCpu, 1),
    peakMemory: round(sum.peakMemory, 1),
    peakLatency: round(sum.peakLatency, 1),
    dataPointCount: n,
  };
}

// ─── Chart Data ─────────────────────────────────────────────────────────────
// Bucketing by timestamp to average across servers at each tick produces
// smooth, meaningful chart lines instead of per-server scatter.

export function toChartData(
  points: DataPoint[],
  visibleCount: number
): ChartDataPoint[] {
  // Group by timestamp (rounded to nearest second for bucketing)
  const buckets = new Map<number, DataPoint[]>();
  for (const p of points) {
    const key = Math.round(p.timestamp / 1000) * 1000;
    const bucket = buckets.get(key);
    if (bucket) {
      bucket.push(p);
    } else {
      buckets.set(key, [p]);
    }
  }

  const sorted = Array.from(buckets.entries())
    .sort(([a], [b]) => a - b)
    .slice(-visibleCount);

  return sorted.map(([ts, bucket]) => {
    const n = bucket.length;
    return {
      timestamp: ts,
      label: new Date(ts).toLocaleTimeString(),
      cpu: round(bucket.reduce((s, p) => s + p.cpu, 0) / n, 1),
      memory: round(bucket.reduce((s, p) => s + p.memory, 0) / n, 1),
      latency: round(bucket.reduce((s, p) => s + p.latency, 0) / n, 1),
      requests: Math.round(bucket.reduce((s, p) => s + p.requests, 0) / n),
      errorRate: round(bucket.reduce((s, p) => s + p.errorRate, 0) / n, 2),
    };
  });
}

// ─── CSV Export ──────────────────────────────────────────────────────────────

export function toCSV(points: DataPoint[]): string {
  const headers = [
    'ID', 'Timestamp', 'Server', 'CPU %', 'Memory %',
    'Requests/s', 'Latency (ms)', 'Error Rate %', 'Throughput (MB/s)',
  ];

  const rows = points.map((p) =>
    [
      p.id,
      new Date(p.timestamp).toISOString(),
      p.serverId,
      p.cpu,
      p.memory,
      p.requests,
      p.latency,
      p.errorRate,
      p.throughput,
    ].join(',')
  );

  return [headers.join(','), ...rows].join('\n');
}

export function downloadCSV(csv: string, filename: string): void {
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

// ─── Helpers ────────────────────────────────────────────────────────────────

function round(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

export function formatNumber(value: number, decimals = 1): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(decimals)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(decimals)}K`;
  return value.toFixed(decimals);
}

export function formatTimestamp(ts: number): string {
  return new Date(ts).toLocaleTimeString();
}
