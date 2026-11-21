/** Chance-of-playing levels an admin can set. Anything else (null) means fully fit. */
export const AVAILABILITY_CHANCES = [0, 25, 50, 75] as const;

export type AvailabilityChance = (typeof AVAILABILITY_CHANCES)[number];

export function isAvailabilityChance(
  value: unknown,
): value is AvailabilityChance {
  return AVAILABILITY_CHANCES.includes(value as AvailabilityChance);
}

/** Normalises a DB value to a known level, or null when fit. */
export function toAvailabilityChance(
  value: number | null | undefined,
): AvailabilityChance | null {
  return isAvailabilityChance(value) ? value : null;
}

export type PlayerAvailability = {
  availabilityChance: number | null;
  availabilityReason: string | null;
};

/** Tailwind classes per level: red for out, amber/yellow as chances improve. */
export const AVAILABILITY_STYLES: Record<
  AvailabilityChance,
  { pill: string; dot: string }
> = {
  0: { pill: "bg-red-500/15 text-red-500", dot: "bg-red-500" },
  25: { pill: "bg-orange-500/15 text-orange-500", dot: "bg-orange-500" },
  50: { pill: "bg-amber-500/15 text-amber-500", dot: "bg-amber-500" },
  75: { pill: "bg-yellow-500/15 text-yellow-500", dot: "bg-yellow-500" },
};

export function availabilityLabel(
  chance: AvailabilityChance,
  reason?: string | null,
): string {
  const base = `${chance}% chance of playing`;
  return reason ? `${base} — ${reason}` : base;
}
