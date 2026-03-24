import { useEffect, useState } from 'react';

/**
 * Debounces a rapidly changing value.
 *
 * Used for filter inputs that trigger expensive re-computations —
 * typing in a range slider shouldn't recalculate on every pixel.
 */
export function useDebounce<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}
