import { useCallback, useEffect, useRef } from 'react';
import {
  useDashboardDispatch,
  useDashboardState,
} from '../context/DashboardContext';
import { generateBatch, deriveServerStatus } from '../utils/dataGenerator';

/**
 * Manages the simulated real-time data stream lifecycle.
 *
 * Why useRef for the interval: React's useEffect cleanup runs on every
 * re-render if deps change, but we need the interval ID to persist across
 * renders without triggering re-renders itself.
 */
export function useDataStream() {
  const { streamStatus, updateInterval } = useDashboardState();
  const dispatch = useDashboardDispatch();
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clearStream = useCallback(() => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const tick = useCallback(() => {
    try {
      const batch = generateBatch();
      dispatch({ type: 'ADD_DATA_POINTS', payload: batch });

      // Derive server health from latest readings
      for (const point of batch) {
        const status = deriveServerStatus(point);
        dispatch({
          type: 'UPDATE_SERVER_STATUS',
          payload: { serverId: point.serverId, status },
        });
      }
    } catch {
      dispatch({ type: 'SET_ERROR', payload: 'Data generation failed' });
    }
  }, [dispatch]);

  // Start/stop the interval based on streamStatus
  useEffect(() => {
    if (streamStatus === 'running') {
      // Generate first batch immediately so the UI isn't empty for 1 second
      tick();
      intervalRef.current = setInterval(tick, updateInterval);
    } else {
      clearStream();
    }

    // Cleanup on unmount or when deps change — prevents memory leaks
    return clearStream;
  }, [streamStatus, updateInterval, tick, clearStream]);

  const start = useCallback(() => {
    dispatch({ type: 'SET_STREAM_STATUS', payload: 'running' });
  }, [dispatch]);

  const pause = useCallback(() => {
    dispatch({ type: 'SET_STREAM_STATUS', payload: 'paused' });
  }, [dispatch]);

  const stop = useCallback(() => {
    dispatch({ type: 'SET_STREAM_STATUS', payload: 'idle' });
    dispatch({ type: 'CLEAR_DATA' });
  }, [dispatch]);

  const setInterval_ = useCallback(
    (ms: number) => {
      dispatch({ type: 'SET_UPDATE_INTERVAL', payload: ms });
    },
    [dispatch]
  );

  return { start, pause, stop, setInterval: setInterval_, streamStatus };
}
