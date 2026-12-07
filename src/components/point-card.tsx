import { Link } from "@tanstack/react-router";

import { CATEGORY_ICONS, CATEGORY_LABELS, type AccessPoint } from "@/data/accessibility";
import { StatusBadge } from "@/components/status-badge";

export function PointCard({ point }: { point: AccessPoint }) {
  return (
    <article className="group relative flex flex-col gap-3 rounded-lg border border-border bg-card p-5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-secondary text-lg"
          >
            {CATEGORY_ICONS[point.category]}
          </span>
          <div>
            <p className="text-[11px] font-bold tracking-[0.14em] text-muted-foreground uppercase">
              {CATEGORY_LABELS[point.category]}
            </p>
            <h3 className="font-display text-lg leading-tight font-semibold text-card-foreground">{point.name}</h3>
          </div>
        </div>
        <StatusBadge status={point.status} />
      </div>

      <p className="text-sm text-muted-foreground">{point.notes}</p>

      <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3 text-xs text-muted-foreground">
        <span>
          {point.address} · {point.district}
        </span>
        <span className="flex items-center gap-3">
          <span className="font-mono font-bold text-foreground">{point.score}/100</span>
          <span>{point.reports} relatos</span>
        </span>
      </div>

      <Link
        to="/pontos"
        search={{ q: point.name }}
        className="absolute inset-0 rounded-lg"
        aria-label={`Ver detalhes de ${point.name}`}
      >
        <span className="sr-only">Ver detalhes</span>
      </Link>
    </article>
  );
}
