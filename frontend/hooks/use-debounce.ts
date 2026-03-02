import { useEffect, useState } from "react";

/**
 * Returns a debounced version of `value` that only updates after `delay` ms of inactivity.
 * @param value - The value to debounce
 * @param delay - Debounce delay in ms (default: 500)
 */
export function useDebounce<T>(value: T, delay = 500): T {
  const [debounced, setDebounced] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}
