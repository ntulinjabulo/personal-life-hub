import { useEffect, useState } from 'react';

/**
 * A coarse clock that re-renders on an interval so relative labels like
 * "Overdue" and "Today" stay accurate without reading the clock during render.
 */
export function useNow(intervalMs = 60_000) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);

  return now;
}
