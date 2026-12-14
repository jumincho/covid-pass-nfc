/** Taps on the same venue's tag within this window count as the same visit. */
export const DUPLICATE_WINDOW_MS = 10 * 60_000;

/** Entry logs are kept for four weeks, as Korean guidance asked in 2021. */
export const RETENTION_MS = 28 * 86_400_000;

/**
 * Whether a check-in at [now] repeats the one at [previous] (epoch milliseconds). A [previous]
 * later than [now] is not a duplicate, so a clock that went backwards never locks anyone out.
 */
export function isDuplicateCheckIn(previous: number | null, now: number): boolean {
  if (previous === null) return false;
  const elapsed = now - previous;
  return elapsed >= 0 && elapsed < DUPLICATE_WINDOW_MS;
}

/** Entries made before the returned instant are due for deletion at [now]. */
export function retentionCutoff(now: number): number {
  return now - RETENTION_MS;
}
