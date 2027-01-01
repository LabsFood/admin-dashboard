"use client";

import { useEffect, useState } from "react";

/** La valeur, `delay` ms après son dernier changement : une recherche part quand on cesse de taper. */
export function useDebounced<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}
