import { useMemo } from 'react';
import { useDashboardState } from '../context/DashboardContext';
import type { AggregatedMetrics, ChartDataPoint } from '../types';
import { aggregateMetrics, toChartData } from '../utils/transforms';
import { CHART_VISIBLE_POINTS } from '../utils/constants';

/**
 * Derives aggregated metrics and chart data from raw data points.
 *
 * These computations scan the full dataset — memoization here avoids
 * redundant O(n) passes on every render.
 */
export function useMetrics(): {
  metrics: AggregatedMetrics;
  chartData: ChartDataPoint[];
} {
  const { dataPoints } = useDashboardState();

  const metrics = useMemo(
    () => aggregateMetrics(dataPoints),
    [dataPoints]
  );

  const chartData = useMemo(
    () => toChartData(dataPoints, CHART_VISIBLE_POINTS),
    [dataPoints]
  );

  return { metrics, chartData };
}
