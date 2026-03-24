import { memo, useState, useEffect, useCallback } from 'react';
import { useFilteredData, useDebounce } from '../hooks';
import { SERVERS } from '../utils/constants';
import type { SortField, SortDirection } from '../types';

const SORT_FIELDS: { value: SortField; label: string }[] = [
  { value: 'timestamp', label: 'Time' },
  { value: 'cpu', label: 'CPU' },
  { value: 'memory', label: 'Memory' },
  { value: 'latency', label: 'Latency' },
  { value: 'requests', label: 'Requests' },
  { value: 'errorRate', label: 'Error Rate' },
  { value: 'throughput', label: 'Throughput' },
];

/**
 * Filter and sort controls for the data table.
 * Uses debouncing on range inputs to avoid expensive filtering on every
 * slider movement — only commits the filter after the user stops adjusting.
 */
export const FilterPanel = memo(function FilterPanel() {
  const { filter, sort, setFilter, setSort } = useFilteredData();

  // Local state for sliders, debounced before dispatching
  const [cpuRange, setCpuRange] = useState([filter.minCpu, filter.maxCpu]);
  const [latencyRange, setLatencyRange] = useState([filter.minLatency, filter.maxLatency]);

  const debouncedCpu = useDebounce(cpuRange, 300);
  const debouncedLatency = useDebounce(latencyRange, 300);

  // Sync debounced values to global filter
  useEffect(() => {
    setFilter({ minCpu: debouncedCpu[0], maxCpu: debouncedCpu[1] });
  }, [debouncedCpu, setFilter]);

  useEffect(() => {
    setFilter({ minLatency: debouncedLatency[0], maxLatency: debouncedLatency[1] });
  }, [debouncedLatency, setFilter]);

  const toggleServer = useCallback(
    (serverId: string) => {
      const current = filter.serverIds;
      const next = current.includes(serverId)
        ? current.filter((id) => id !== serverId)
        : [...current, serverId];
      // Don't allow deselecting all servers
      if (next.length > 0) {
        setFilter({ serverIds: next });
      }
    },
    [filter.serverIds, setFilter]
  );

  const handleSortField = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      setSort({ ...sort, field: e.target.value as SortField });
    },
    [sort, setSort]
  );

  const toggleSortDirection = useCallback(() => {
    const next: SortDirection = sort.direction === 'asc' ? 'desc' : 'asc';
    setSort({ ...sort, direction: next });
  }, [sort, setSort]);

  return (
    <div className="filter-panel">
      <h3 className="filter-panel__title">Filters & Sort</h3>

      {/* Server Selection */}
      <div className="filter-section">
        <label className="filter-label">Servers</label>
        <div className="server-chips">
          {SERVERS.map((server) => (
            <button
              key={server.id}
              className={`chip ${
                filter.serverIds.includes(server.id) ? 'chip--active' : ''
              }`}
              onClick={() => toggleServer(server.id)}
            >
              {server.name}
            </button>
          ))}
        </div>
      </div>

      {/* CPU Range */}
      <div className="filter-section">
        <label className="filter-label">
          CPU: {cpuRange[0]}% – {cpuRange[1]}%
        </label>
        <div className="range-group">
          <input
            type="range"
            min={0}
            max={100}
            value={cpuRange[0]}
            onChange={(e) =>
              setCpuRange([Math.min(Number(e.target.value), cpuRange[1]), cpuRange[1]])
            }
            aria-label="Minimum CPU"
          />
          <input
            type="range"
            min={0}
            max={100}
            value={cpuRange[1]}
            onChange={(e) =>
              setCpuRange([cpuRange[0], Math.max(Number(e.target.value), cpuRange[0])])
            }
            aria-label="Maximum CPU"
          />
        </div>
      </div>

      {/* Latency Range */}
      <div className="filter-section">
        <label className="filter-label">
          Latency: {latencyRange[0]}ms – {latencyRange[1]}ms
        </label>
        <div className="range-group">
          <input
            type="range"
            min={0}
            max={1000}
            step={10}
            value={latencyRange[0]}
            onChange={(e) =>
              setLatencyRange([
                Math.min(Number(e.target.value), latencyRange[1]),
                latencyRange[1],
              ])
            }
            aria-label="Minimum latency"
          />
          <input
            type="range"
            min={0}
            max={1000}
            step={10}
            value={latencyRange[1]}
            onChange={(e) =>
              setLatencyRange([
                latencyRange[0],
                Math.max(Number(e.target.value), latencyRange[0]),
              ])
            }
            aria-label="Maximum latency"
          />
        </div>
      </div>

      {/* Sort Controls */}
      <div className="filter-section">
        <label className="filter-label">Sort By</label>
        <div className="sort-controls">
          <select
            value={sort.field}
            onChange={handleSortField}
            className="sort-select"
          >
            {SORT_FIELDS.map((f) => (
              <option key={f.value} value={f.value}>
                {f.label}
              </option>
            ))}
          </select>
          <button
            className="btn btn--icon"
            onClick={toggleSortDirection}
            aria-label={`Sort ${sort.direction === 'asc' ? 'descending' : 'ascending'}`}
            title={sort.direction === 'asc' ? 'Ascending' : 'Descending'}
          >
            {sort.direction === 'asc' ? '↑' : '↓'}
          </button>
        </div>
      </div>
    </div>
  );
});
