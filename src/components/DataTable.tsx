import { memo } from 'react';
import { List } from 'react-window';
import { useFilteredData } from '../hooks';
import { TABLE_ROW_HEIGHT, TABLE_VISIBLE_ROWS, THRESHOLDS } from '../utils/constants';
import { formatTimestamp } from '../utils/transforms';
import type { DataPoint } from '../types';

/**
 * Virtualized data table for displaying raw data points.
 *
 * Why react-window: with 200+ rows updating every second, rendering all rows
 * to the DOM would cause layout thrashing. Virtualization only renders
 * the ~12 visible rows + a small overscan buffer.
 */
export const DataTable = memo(function DataTable() {
  const { sortedData } = useFilteredData();

  if (sortedData.length === 0) {
    return (
      <div className="data-table data-table--empty">
        <p>No data points match the current filters</p>
      </div>
    );
  }

  return (
    <div className="data-table">
      <div className="data-table__header">
        <h3>Live Data Feed</h3>
        <span className="data-table__count">{sortedData.length} records</span>
      </div>

      {/* Fixed header row */}
      <div className="table-header" role="row">
        <span className="table-cell table-cell--time">Time</span>
        <span className="table-cell table-cell--server">Server</span>
        <span className="table-cell table-cell--num">CPU</span>
        <span className="table-cell table-cell--num">Memory</span>
        <span className="table-cell table-cell--num">Req/s</span>
        <span className="table-cell table-cell--num">Latency</span>
        <span className="table-cell table-cell--num">Errors</span>
        <span className="table-cell table-cell--num">MB/s</span>
      </div>

      <List
        height={TABLE_ROW_HEIGHT * TABLE_VISIBLE_ROWS}
        itemCount={sortedData.length}
        itemSize={TABLE_ROW_HEIGHT}
        width="100%"
        itemData={sortedData}
        overscanCount={5}
      >
        {Row}
      </List>
    </div>
  );
});

// Extracted as a named component so react-window can memoize it
const Row = memo(function Row({
  index,
  style,
  data,
}: {
  index: number;
  style: React.CSSProperties;
  data: DataPoint[];
}) {
  const point = data[index];

  return (
    <div
      className={`table-row ${index % 2 === 0 ? 'table-row--even' : ''}`}
      style={style}
      role="row"
    >
      <span className="table-cell table-cell--time">
        {formatTimestamp(point.timestamp)}
      </span>
      <span className="table-cell table-cell--server">{point.serverId}</span>
      <span className={`table-cell table-cell--num ${getCellClass(point.cpu, THRESHOLDS.cpu)}`}>
        {point.cpu}%
      </span>
      <span className={`table-cell table-cell--num ${getCellClass(point.memory, THRESHOLDS.memory)}`}>
        {point.memory}%
      </span>
      <span className="table-cell table-cell--num">{point.requests}</span>
      <span className={`table-cell table-cell--num ${getCellClass(point.latency, THRESHOLDS.latency)}`}>
        {point.latency}ms
      </span>
      <span className={`table-cell table-cell--num ${getCellClass(point.errorRate, THRESHOLDS.errorRate)}`}>
        {point.errorRate}%
      </span>
      <span className="table-cell table-cell--num">{point.throughput}</span>
    </div>
  );
});

function getCellClass(
  value: number,
  thresholds: { warning: number; critical: number }
): string {
  if (value >= thresholds.critical) return 'cell--critical';
  if (value >= thresholds.warning) return 'cell--warning';
  return '';
}
