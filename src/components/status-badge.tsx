import { STATUS_HINTS, STATUS_LABELS, type AccessStatus } from "@/data/accessibility";
import { cn } from "@/lib/utils";

const STATUS_CLASSES: Record<AccessStatus, string> = {
  ok: "bg-ok-soft text-ok border-ok/40",
  warn: "bg-warn-soft text-warn border-warn/40",
  bad: "bg-bad-soft text-bad border-bad/40",
};

const STATUS_GLYPH: Record<AccessStatus, string> = {
  ok: "✓",
  warn: "!",
  bad: "✕",
};

export function StatusBadge({
  status,
  withHint = false,
  className,
}: {
  status: AccessStatus;
  withHint?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold tracking-wide uppercase",
        STATUS_CLASSES[status],
        className,
      )}
    >
      <span aria-hidden="true" className="grid h-4 w-4 place-items-center rounded-full bg-current/15 text-[11px]">
        {STATUS_GLYPH[status]}
      </span>
      {STATUS_LABELS[status]}
      {withHint ? <span className="font-normal normal-case opacity-80">— {STATUS_HINTS[status]}</span> : null}
    </span>
  );
}
