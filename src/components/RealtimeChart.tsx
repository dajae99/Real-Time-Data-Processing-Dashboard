import { memo, useState, useCallback } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { useMetrics } from '../hooks';
import { CHART_COLORS } from '../utils/constants';
import type { MetricKey } from '../types';

const METRIC_OPTIONS: { key: MetricKey; label: string }[] = [
  { key: 'cpu', label: 'CPU %' },
  { key: 'memory', label: 'Memory %' },
  { key: 'latency', label: 'Latency (ms)' },
  { key: 'requests', label: 'Requests/s' },
  { key: 'errorRate', label: 'Error Rate %' },
];

/**
 * Real-time line chart that displays historical metric trends.
 *
 * Why local state for visible metrics: this is purely a UI concern
 * (which lines to show) — no reason to put it in global state.
 */
export const RealtimeChart = memo(function RealtimeChart() {
  const { chartData } = useMetrics();
  const [visibleMetrics, setVisibleMetrics] = useState<Set<MetricKey>>(
    new Set(['cpu', 'latency', 'requests'])
  );

  const toggleMetric = useCallback((key: MetricKey) => {
    setVisibleMetrics((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        // Don't allow hiding all metrics
        if (next.size > 1) next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  }, []);

  if (chartData.length === 0) {
    return (
      <div className="chart-container chart-container--empty">
        <p>Waiting for data...</p>
      </div>
    );
  }

  return (
    <div className="chart-container">
      <div className="chart-container__header">
        <h3>Real-Time Metrics</h3>
        <div className="chart-container__toggles">
          {METRIC_OPTIONS.map(({ key, label }) => (
            <button
              key={key}
              className={`chip ${visibleMetrics.has(key) ? 'chip--active' : ''}`}
              style={
                visibleMetrics.has(key)
                  ? { backgroundColor: CHART_COLORS[key], color: '#fff' }
                  : undefined
              }
              onClick={() => toggleMetric(key)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <ResponsiveContainer width="100%" height={320}>
        <LineChart data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
          <XAxis
            dataKey="label"
            stroke="#6b7280"
            tick={{ fontSize: 11 }}
            interval="preserveStartEnd"
          />
          <YAxis stroke="#6b7280" tick={{ fontSize: 11 }} />
          <Tooltip
            contentStyle={{
              backgroundColor: '#1e293b',
              border: '1px solid #334155',
              borderRadius: '8px',
              color: '#f1f5f9',
            }}
          />
          <Legend />

          {visibleMetrics.has('cpu') && (
            <Line
              type="monotone"
              dataKey="cpu"
              name="CPU %"
              stroke={CHART_COLORS.cpu}
              strokeWidth={2}
              dot={false}
              isAnimationActive={false}
            />
          )}
          {visibleMetrics.has('memory') && (
            <Line
              type="monotone"
              dataKey="memory"
              name="Memory %"
              stroke={CHART_COLORS.memory}
              strokeWidth={2}
              dot={false}
              isAnimationActive={false}
            />
          )}
          {visibleMetrics.has('latency') && (
            <Line
              type="monotone"
              dataKey="latency"
              name="Latency (ms)"
              stroke={CHART_COLORS.latency}
              strokeWidth={2}
              dot={false}
              isAnimationActive={false}
            />
          )}
          {visibleMetrics.has('requests') && (
            <Line
              type="monotone"
              dataKey="requests"
              name="Requests/s"
              stroke={CHART_COLORS.requests}
              strokeWidth={2}
              dot={false}
              isAnimationActive={false}
            />
          )}
          {visibleMetrics.has('errorRate') && (
            <Line
              type="monotone"
              dataKey="errorRate"
              name="Error Rate %"
              stroke={CHART_COLORS.errorRate}
              strokeWidth={2}
              dot={false}
              isAnimationActive={false}
            />
          )}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
});
