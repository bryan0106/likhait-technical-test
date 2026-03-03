import { useState, useEffect } from "react";

/**
 * Returns true when the given media query matches (e.g. for responsive layout).
 */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(
    () =>
      (typeof window !== "undefined" && window.matchMedia(query).matches) ||
      false,
  );

  useEffect(() => {
    const media = window.matchMedia(query);
    const handler = () => setMatches(media.matches);
    setMatches(media.matches);
    media.addEventListener("change", handler);
    return () => media.removeEventListener("change", handler);
  }, [query]);

  return matches;
}

/** Common breakpoint for mobile layout */
export const MOBILE_BREAKPOINT = "(max-width: 768px)";
