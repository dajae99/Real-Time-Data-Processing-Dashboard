import { memo, useCallback } from 'react';
import { useFilteredData } from '../hooks';
import { toCSV, downloadCSV } from '../utils/transforms';

/**
 * Exports the currently filtered data set as a CSV file.
 * useCallback ensures the handler reference is stable for React.memo.
 */
export const ExportButton = memo(function ExportButton() {
  const { sortedData } = useFilteredData();

  const handleExport = useCallback(() => {
    if (sortedData.length === 0) return;
    const csv = toCSV(sortedData);
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    downloadCSV(csv, `dashboard-export-${timestamp}.csv`);
  }, [sortedData]);

  return (
    <button
      className="btn btn--secondary btn--export"
      onClick={handleExport}
      disabled={sortedData.length === 0}
      title="Export filtered data as CSV"
    >
      Export CSV ({sortedData.length})
    </button>
  );
});
