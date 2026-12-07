import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, MapPin, ShieldCheck } from "lucide-react";

import { AccessMap } from "@/components/access-map";
import { PointCard } from "@/components/point-card";
import { StatusBadge } from "@/components/status-badge";
import {
  ACCESS_POINTS,
  STATUS_HINTS,
  STATUS_LABELS,
  cityStats,
  countByStatus,
  filterPoints,
  sortByScore,
  type AccessStatus,
} from "@/data/accessibility";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Rota Livre — Mapa de Acessibilidade Urbana" },
      {
        name: "description",
        content:
          "Veja no mapa quais pontos da cidade são acessíveis, quais exigem apoio e quais impedem o uso independente.",
      },
      { property: "og:title", content: "Rota Livre — Mapa de Acessibilidade Urbana" },
      {
        property: "og:description",
        content: "Calçadas, rampas, transporte e equipamentos públicos auditados por nota de acessibilidade.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const STATUSES: AccessStatus[] = ["ok", "warn", "bad"];

function Index() {
  const [active, setActive] = useState<AccessStatus[]>([]);

  const visible = useMemo(() => filterPoints(ACCESS_POINTS, { statuses: active }), [active]);
  const counts = useMemo(() => countByStatus(ACCESS_POINTS), []);
  const stats = useMemo(() => cityStats(ACCESS_POINTS), []);
  const critical = useMemo(() => sortByScore(ACCESS_POINTS, "asc").slice(0, 3), []);

  function toggle(status: AccessStatus) {
    setActive((current) => (current.includes(status) ? current.filter((s) => s !== status) : [...current, status]));
  }

  return (
    <>
      <section className="grid-paper relative overflow-hidden border-b border-border">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 lg:grid-cols-[1.15fr_1fr] lg:py-24">
          <div className="animate-[rise_0.6s_cubic-bezier(0.22,1,0.36,1)_both]">
            <p className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold text-muted-foreground">
              <span className="h-2 w-2 rounded-full bg-ok" aria-hidden="true" />
              Engenharia de Software III · projeto acadêmico
            </p>
            <h1 className="mt-5 font-display text-5xl leading-[1.03] font-semibold tracking-tight text-balance sm:text-6xl">
              Uma cidade só é acessível quando a <span className="text-primary">rota</span> é livre.
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">
              O Rota Livre audita calçadas, rampas, estações e equipamentos públicos e devolve uma nota de 0 a 100
              para cada ponto. O mapa mostra onde uma pessoa consegue passar sozinha — e onde ela não consegue.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/pontos"
                className="inline-flex items-center gap-2 rounded-md bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-transform hover:-translate-y-0.5"
              >
                <MapPin className="h-4 w-4" aria-hidden="true" />
                Abrir o mapa completo
              </Link>
              <Link
                to="/relatar"
                className="inline-flex items-center gap-2 rounded-md border border-border bg-card px-5 py-3 text-sm font-semibold transition-transform hover:-translate-y-0.5"
              >
                Relatar uma barreira
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-border pt-6 sm:grid-cols-4">
              {stats.map((stat) => (
                <div key={stat.label}>
                  <dt className="text-[11px] font-bold tracking-[0.12em] text-muted-foreground uppercase">
                    {stat.label}
                  </dt>
                  <dd className="font-display text-3xl font-semibold">{stat.value}</dd>
                  <dd className="text-xs text-muted-foreground">{stat.hint}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative">
            <div className="rounded-2xl border border-border bg-card p-6 shadow-xl">
              <p className="text-[11px] font-bold tracking-[0.16em] text-muted-foreground uppercase">
                Como ler o mapa
              </p>
              <ul className="mt-4 space-y-3">
                {STATUSES.map((status) => (
                  <li key={status} className="flex items-start gap-3 rounded-lg border border-border bg-surface p-3">
                    <StatusBadge status={status} />
                    <p className="text-sm text-muted-foreground">{STATUS_HINTS[status]}</p>
                  </li>
                ))}
              </ul>
              <p className="mt-5 flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                Cada nota vem de uma vistoria com checklist de 12 critérios: piso, inclinação, largura livre, sinalização
                tátil, aviso sonoro e tempo de travessia.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-3xl font-semibold">Mapa da cidade</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Filtre por situação para ver só os pontos que interessam agora.
            </p>
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por situação">
            {STATUSES.map((status) => {
              const on = active.includes(status);
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => toggle(status)}
                  aria-pressed={on}
                  className={cn(
                    "rounded-full border px-4 py-2 text-sm font-semibold transition-colors",
                    on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:bg-secondary",
                  )}
                >
                  {STATUS_LABELS[status]} · {counts[status]}
                </button>
              );
            })}
            {active.length > 0 ? (
              <button
                type="button"
                onClick={() => setActive([])}
                className="rounded-full border border-dashed border-border px-4 py-2 text-sm font-semibold text-muted-foreground hover:bg-secondary"
              >
                Limpar
              </button>
            ) : null}
          </div>
        </div>

        <div className="mt-6">
          <AccessMap points={visible} height="h-[520px]" />
        </div>
        <p className="mt-3 text-xs text-muted-foreground" aria-live="polite">
          {visible.length} de {ACCESS_POINTS.length} pontos exibidos.
        </p>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-6">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-display text-3xl font-semibold">Onde a cidade falha hoje</h2>
          <Link to="/pontos" className="text-sm font-semibold text-primary hover:underline">
            Ver todos os pontos
          </Link>
        </div>
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {critical.map((point) => (
            <PointCard key={point.id} point={point} />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-10">
        <div className="hazard-stripes rounded-2xl border border-border bg-card p-8 sm:p-12">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl font-semibold">Vi uma barreira na rua</h2>
            <p className="mt-3 text-muted-foreground">
              O relatório leva dois minutos: nome do lugar, tipo de barreira e uma foto opcional. A nota do ponto é
              recalculada quando a vistoria confirma o relato.
            </p>
            <Link
              to="/relatar"
              className="mt-6 inline-flex items-center gap-2 rounded-md bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-transform hover:-translate-y-0.5"
            >
              Enviar um relato
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
