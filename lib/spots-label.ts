/**
 * Site standard: the "Only X spots" badge shows a camp's TOTAL capacity,
 * never the number of spots left.
 *
 * Cards built from the camps database once passed `capacity - registered`
 * and showed "Only 9 spots" on a 16-player camp. It has happened more than once.
 * Camp cards now take only `totalSpots` (the capacity). Sold-out and
 * "Selling Fast" / "Almost Full" status come from their own badges.
 */
export function totalSpotsLabel(capacity: number | null | undefined): string | undefined {
  if (capacity == null || !Number.isFinite(capacity) || capacity <= 0) return undefined
  const total = Math.floor(capacity)
  return `Only ${total} ${total === 1 ? "spot" : "spots"}`
}
