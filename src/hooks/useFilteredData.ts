import { useMemo, useCallback } from 'react';
import {
  useDashboardDispatch,
  useDashboardState,
} from '../context/DashboardContext';
import type { FilterConfig, SortConfig } from '../types';
import { filterDataPoints, sortDataPoints } from '../utils/transforms';

/**
 * Provides filtered + sorted data with memoization.
 *
 * Why useMemo here: filtering and sorting 200+ data points every render
 * is O(n log n). Memoizing ensures we only recompute when the inputs
 * actually change (data, filter, or sort config).
 */
export function useFilteredData() {
  const { dataPoints, filter, sort } = useDashboardState();
  const dispatch = useDashboardDispatch();

  const filteredData = useMemo(
    () => filterDataPoints(dataPoints, filter),
    [dataPoints, filter]
  );

  const sortedData = useMemo(
    () => sortDataPoints(filteredData, sort),
    [filteredData, sort]
  );

  const setFilter = useCallback(
    (update: Partial<FilterConfig>) => {
      dispatch({ type: 'SET_FILTER', payload: update });
    },
    [dispatch]
  );

  const setSort = useCallback(
    (config: SortConfig) => {
      dispatch({ type: 'SET_SORT', payload: config });
    },
    [dispatch]
  );

  return { filteredData, sortedData, filter, sort, setFilter, setSort };
}
