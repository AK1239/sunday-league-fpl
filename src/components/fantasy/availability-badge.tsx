import {
  AVAILABILITY_STYLES,
  availabilityLabel,
  toAvailabilityChance,
} from "@/lib/availability";
import { cn } from "@/lib/utils";

/**
 * Chance-of-playing flag. Renders nothing for a fully fit player.
 * `compact` shows just the percentage (for pitch slots); otherwise the reason
 * is shown alongside it.
 */
export function AvailabilityBadge({
  chance,
  reason,
  compact = false,
  className,
}: {
  chance: number | null | undefined;
  reason?: string | null;
  compact?: boolean;
  className?: string;
}) {
  const level = toAvailabilityChance(chance);
  if (level == null) return null;
  const styles = AVAILABILITY_STYLES[level];
  const label = availabilityLabel(level, reason);

  return (
    <span
      title={label}
      aria-label={label}
      className={cn(
        "inline-flex max-w-full items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] leading-none font-semibold tabular-nums",
        styles.pill,
        className,
      )}
    >
      <span
        aria-hidden
        className={cn("size-1.5 shrink-0 rounded-full", styles.dot)}
      />
      <span>{level}%</span>
      {!compact && reason ? (
        <span className="truncate font-medium">· {reason}</span>
      ) : null}
    </span>
  );
}
