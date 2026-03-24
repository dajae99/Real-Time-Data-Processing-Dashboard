import { memo } from 'react';
import { useDashboardState } from '../context/DashboardContext';
import { STATUS_COLORS } from '../utils/constants';

/**
 * Displays the health status of each server in the fleet.
 * Memoized — only re-renders when server statuses actually change.
 */
export const ServerStatus = memo(function ServerStatus() {
  const { servers } = useDashboardState();

  return (
    <div className="server-status">
      <h3>Server Fleet</h3>
      <div className="server-grid">
        {servers.map((server) => (
          <div key={server.id} className={`server-card server-card--${server.status}`}>
            <div
              className="server-card__indicator"
              style={{ backgroundColor: STATUS_COLORS[server.status] }}
            />
            <div className="server-card__info">
              <span className="server-card__name">{server.name}</span>
              <span className="server-card__region">{server.region}</span>
            </div>
            <span className="server-card__status">{server.status}</span>
          </div>
        ))}
      </div>
    </div>
  );
});
