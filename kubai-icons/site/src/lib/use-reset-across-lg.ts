import { useEffect, useState } from "react";

/** Tailwind's `lg`, from which the header's bar has all its links. */
const LG = "(min-width: 64rem)";

/**
 * A key that changes each time the window crosses `lg`. The header's menu, keyed by it, starts over,
 * closed, at once: on the other side it holds other rows and hangs from another place.
 */
export function useResetAcrossLg() {
  const [key, setKey] = useState(0);
  useEffect(() => {
    const query = matchMedia(LG);
    const reset = () => setKey((k) => k + 1);
    query.addEventListener("change", reset);
    return () => query.removeEventListener("change", reset);
  }, []);
  return key;
}
