import { memo, useCallback } from 'react';
import { useDataStream } from '../hooks';
import type { StreamStatus } from '../types';

/**
 * Controls for the data stream lifecycle.
 * Memoized because it only depends on streamStatus — shouldn't re-render
 * when data points update.
 */
export const StreamControls = memo(function StreamControls() {
  const { start, pause, stop, setInterval, streamStatus } = useDataStream();

  const handleSpeedChange = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      setInterval(Number(e.target.value));
    },
    [setInterval]
  );

  return (
    <div className="stream-controls">
      <div className="stream-controls__status">
        <span
          className={`status-dot status-dot--${statusColor(streamStatus)}`}
        />
        <span className="stream-controls__label">
          {statusLabel(streamStatus)}
        </span>
      </div>

      <div className="stream-controls__actions">
        {streamStatus !== 'running' && (
          <button className="btn btn--primary" onClick={start}>
            {streamStatus === 'paused' ? 'Resume' : 'Start'}
          </button>
        )}
        {streamStatus === 'running' && (
          <button className="btn btn--secondary" onClick={pause}>
            Pause
          </button>
        )}
        {streamStatus !== 'idle' && (
          <button className="btn btn--danger" onClick={stop}>
            Stop
          </button>
        )}

        <select
          className="stream-controls__speed"
          defaultValue="1000"
          onChange={handleSpeedChange}
          aria-label="Update interval"
        >
          <option value="500">0.5s</option>
          <option value="1000">1s</option>
          <option value="2000">2s</option>
          <option value="5000">5s</option>
        </select>
      </div>
    </div>
  );
});

function statusLabel(status: StreamStatus): string {
  switch (status) {
    case 'running': return 'Live';
    case 'paused':  return 'Paused';
    case 'error':   return 'Error';
    default:        return 'Idle';
  }
}

function statusColor(status: StreamStatus): string {
  switch (status) {
    case 'running': return 'green';
    case 'paused':  return 'yellow';
    case 'error':   return 'red';
    default:        return 'gray';
  }
}
