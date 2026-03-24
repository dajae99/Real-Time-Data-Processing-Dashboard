import { memo } from 'react';
import { useMetrics } from '../hooks';
import { THRESHOLDS } from '../utils/constants';
import { formatNumber } from '../utils/transforms';

/**
 * Summary metrics displayed as cards at the top of the dashboard.
 * Memoized at the component level — useMetrics already memoizes the computation,
 * but React.memo prevents the render itself if metrics haven't changed.
 */
export const MetricsCards = memo(function MetricsCards() {
  const { metrics } = useMetrics();

  const cards = [
    {
      label: 'Avg CPU',
      value: `${metrics.avgCpu}%`,
      peak: `Peak: ${metrics.peakCpu}%`,
      status: getStatus(metrics.avgCpu, THRESHOLDS.cpu),
      icon: '⚡',
    },
    {
      label: 'Avg Memory',
      value: `${metrics.avgMemory}%`,
      peak: `Peak: ${metrics.peakMemory}%`,
      status: getStatus(metrics.avgMemory, THRESHOLDS.memory),
      icon: '🧠',
    },
    {
      label: 'Avg Latency',
      value: `${metrics.avgLatency}ms`,
      peak: `Peak: ${metrics.peakLatency}ms`,
      status: getStatus(metrics.avgLatency, THRESHOLDS.latency),
      icon: '📡',
    },
    {
      label: 'Total Requests',
      value: formatNumber(metrics.totalRequests, 0),
      peak: `${metrics.dataPointCount} samples`,
      status: 'normal' as const,
      icon: '📊',
    },
    {
      label: 'Error Rate',
      value: `${metrics.avgErrorRate}%`,
      peak: '',
      status: getStatus(metrics.avgErrorRate, THRESHOLDS.errorRate),
      icon: '⚠️',
    },
    {
      label: 'Throughput',
      value: `${metrics.avgThroughput} MB/s`,
      peak: '',
      status: 'normal' as const,
      icon: '🔄',
    },
  ];

  if (metrics.dataPointCount === 0) {
    return (
      <div className="metrics-cards metrics-cards--empty">
        <p>Start the data stream to see metrics</p>
      </div>
    );
  }

  return (
    <div className="metrics-cards">
      {cards.map((card) => (
        <div
          key={card.label}
          className={`metric-card metric-card--${card.status}`}
        >
          <div className="metric-card__header">
            <span className="metric-card__icon">{card.icon}</span>
            <span className="metric-card__label">{card.label}</span>
          </div>
          <div className="metric-card__value">{card.value}</div>
          {card.peak && (
            <div className="metric-card__peak">{card.peak}</div>
          )}
        </div>
      ))}
    </div>
  );
});

function getStatus(
  value: number,
  thresholds: { warning: number; critical: number }
): 'normal' | 'warning' | 'critical' {
  if (value >= thresholds.critical) return 'critical';
  if (value >= thresholds.warning) return 'warning';
  return 'normal';
}
