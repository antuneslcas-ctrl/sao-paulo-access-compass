import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { z } from "zod";

import { AccessMap } from "@/components/access-map";
import { PointCard } from "@/components/point-card";
import {
  ACCESS_POINTS,
  CATEGORY_LABELS,
  STATUS_LABELS,
  filterPoints,
  sortByScore,
  type AccessCategory,
  type AccessStatus,
} from "@/data/accessibility";
import { cn } from "@/lib/utils";

const searchSchema = z.object({ q: z.string().optional() });

export const Route = createFileRoute("/pontos")({
  head: () => ({
    meta: [
      { title: "Pontos auditados — Rota Livre" },
      {
        name: "description",
        content: "Lista completa de pontos auditados com nota, situação, endereço e número de relatos.",
      },
      { property: "og:title", content: "Pontos auditados — Rota Livre" },
      {
        property: "og:description",
        content: "Busque por endereço, tipo de ponto ou situação da acessibilidade.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  validateSearch: (search: Record<string, unknown>) => searchSchema.parse(search),
  component: PontosPage,
});

const CATEGORIES = Object.keys(CATEGORY_LABELS) as AccessCategory[];
const STATUSES: AccessStatus[] = ["ok", "warn", "bad"];

function PontosPage() {
  const { q } = Route.useSearch();
  const [query, setQuery] = useState(q ?? "");
  const [categories, setCategories] = useState<AccessCategory[]>([]);
  const [statuses, setStatuses] = useState<AccessStatus[]>([]);
  const [order, setOrder] = useState<"desc" | "asc">("desc");

  const visible = useMemo(
    () => sortByScore(filterPoints(ACCESS_POINTS, { query, categories, statuses }), order),
    [query, categories, statuses, order],
  );

  function toggleCategory(category: AccessCategory) {
    setCategories((current) =>
      current.includes(category) ? current.filter((c) => c !== category) : [...current, category],
    );
  }

  function toggleStatus(status: AccessStatus) {
    setStatuses((current) => (current.includes(status) ? current.filter((s) => s !== status) : [...current, status]));
  }

  return (
    <div className="mx-auto max-w-7xl px-5 py-12">
      <header>
        <h1 className="font-display text-4xl font-semibold">Pontos auditados</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          {ACCESS_POINTS.length} locais vistoriados. Combine busca, tipo de ponto e situação para reduzir a lista.
        </p>
      </header>

      <div className="mt-8 rounded-xl border border-border bg-card p-5">
        <label htmlFor="busca" className="text-[11px] font-bold tracking-[0.14em] text-muted-foreground uppercase">
          Buscar
        </label>
        <div className="mt-2 flex items-center gap-2 rounded-md border border-input bg-background px-3">
          <Search className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <input
            id="busca"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Nome, endereço ou bairro"
            className="w-full bg-transparent py-2.5 text-sm outline-none"
          />
        </div>

        <div className="mt-5 grid gap-5 md:grid-cols-2">
          <fieldset>
            <legend className="text-[11px] font-bold tracking-[0.14em] text-muted-foreground uppercase">
              Tipo de ponto
            </legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {CATEGORIES.map((category) => {
                const on = categories.includes(category);
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => toggleCategory(category)}
                    aria-pressed={on}
                    className={cn(
                      "rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
                      on ? "border-primary bg-primary text-primary-foreground" : "border-border hover:bg-secondary",
                    )}
                  >
                    {CATEGORY_LABELS[category]}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <fieldset>
            <legend className="text-[11px] font-bold tracking-[0.14em] text-muted-foreground uppercase">
              Situação
            </legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {STATUSES.map((status) => {
                const on = statuses.includes(status);
                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => toggleStatus(status)}
                    aria-pressed={on}
                    className={cn(
                      "rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
                      on ? "border-primary bg-primary text-primary-foreground" : "border-border hover:bg-secondary",
                    )}
                  >
                    {STATUS_LABELS[status]}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => setOrder((current) => (current === "desc" ? "asc" : "desc"))}
                className="rounded-full border border-dashed border-border px-3 py-1.5 text-xs font-semibold text-muted-foreground hover:bg-secondary"
              >
                Nota: {order === "desc" ? "maiores primeiro" : "menores primeiro"}
              </button>
            </div>
          </fieldset>
        </div>
      </div>

      <p className="mt-6 text-sm text-muted-foreground" aria-live="polite">
        {visible.length} {visible.length === 1 ? "ponto encontrado" : "pontos encontrados"}
      </p>

      <div className="mt-4 grid gap-5 lg:grid-cols-[1.2fr_1fr]">
        <div className="grid gap-5 sm:grid-cols-2">
          {visible.map((point) => (
            <PointCard key={point.id} point={point} />
          ))}
          {visible.length === 0 ? (
            <p className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted-foreground sm:col-span-2">
              Nenhum ponto corresponde à combinação escolhida. Limpe um dos filtros para ampliar a busca.
            </p>
          ) : null}
        </div>

        <div className="lg:sticky lg:top-20 lg:self-start">
          <AccessMap points={visible} height="h-[420px]" />
        </div>
      </div>
    </div>
  );
}
