import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { CheckCircle2, Send } from "lucide-react";

import { CATEGORY_LABELS, type AccessCategory } from "@/data/accessibility";

const reportSchema = z.object({
  local: z.string().min(3, "Informe o nome ou endereço do local."),
  category: z.enum([
    "transporte",
    "calcada",
    "rampa",
    "piso-tatil",
    "banheiro",
    "saude",
    "equipamento",
    "lazer",
    "estacionamento",
  ]),
  description: z.string().min(20, "Descreva a barreira com pelo menos 20 caracteres."),
  severity: z.enum(["baixa", "media", "alta"]),
  email: z.string().email("E-mail inválido.").optional().or(z.literal("")),
});

type ReportValues = z.infer<typeof reportSchema>;

export const Route = createFileRoute("/relatar")({
  head: () => ({
    meta: [
      { title: "Relatar uma barreira — Rota Livre" },
      {
        name: "description",
        content: "Envie um relato de barreira de acessibilidade encontrada na cidade.",
      },
      { property: "og:title", content: "Relatar uma barreira — Rota Livre" },
      {
        property: "og:description",
        content: "Dois minutos para informar um obstáculo que impede o uso de um espaço público.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RelatarPage,
});

const CATEGORIES = Object.keys(CATEGORY_LABELS) as AccessCategory[];

function RelatarPage() {
  const [sent, setSent] = useState<ReportValues | null>(null);

  const form = useForm<ReportValues>({
    resolver: zodResolver(reportSchema),
    defaultValues: { local: "", category: "calcada", description: "", severity: "media", email: "" },
  });

  function onSubmit(values: ReportValues) {
    setSent(values);
    toast.success("Relato registrado para vistoria.");
  }

  if (sent) {
    return (
      <div className="mx-auto max-w-2xl px-5 py-20 text-center">
        <CheckCircle2 className="mx-auto h-12 w-12 text-ok" aria-hidden="true" />
        <h1 className="mt-4 font-display text-3xl font-semibold">Relato registrado</h1>
        <p className="mt-3 text-muted-foreground">
          Obrigado. O ponto <strong className="text-foreground">{sent.local}</strong> entrou na fila de vistoria e a
          nota será recalculada quando a equipe confirmar a barreira.
        </p>
        <button
          type="button"
          onClick={() => {
            setSent(null);
            form.reset();
          }}
          className="mt-8 rounded-md bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
        >
          Enviar outro relato
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-5 py-12">
      <header>
        <h1 className="font-display text-4xl font-semibold">Relatar uma barreira</h1>
        <p className="mt-2 text-muted-foreground">
          Conte o que impede a passagem. Quanto mais específico o endereço, mais rápida a vistoria.
        </p>
      </header>

      <form onSubmit={form.handleSubmit(onSubmit)} className="mt-8 space-y-6 rounded-xl border border-border bg-card p-6">
        <div>
          <label htmlFor="local" className="text-sm font-semibold">
            Local
          </label>
          <input
            id="local"
            {...form.register("local")}
            aria-invalid={Boolean(form.formState.errors.local)}
            placeholder="Ex.: Calçada da Av. Paulista, em frente ao nº 1500"
            className="mt-1.5 w-full rounded-md border border-input bg-background px-3 py-2.5 text-sm outline-none focus-visible:border-ring"
          />
          {form.formState.errors.local ? (
            <p className="mt-1 text-xs font-semibold text-destructive">{form.formState.errors.local.message}</p>
          ) : null}
        </div>

        <div>
          <label htmlFor="category" className="text-sm font-semibold">
            Tipo de ponto
          </label>
          <select
            id="category"
            {...form.register("category")}
            className="mt-1.5 w-full rounded-md border border-input bg-background px-3 py-2.5 text-sm outline-none focus-visible:border-ring"
          >
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {CATEGORY_LABELS[category]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="description" className="text-sm font-semibold">
            O que impede a passagem?
          </label>
          <textarea
            id="description"
            {...form.register("description")}
            aria-invalid={Boolean(form.formState.errors.description)}
            rows={4}
            placeholder="Ex.: a rampa tem inclinação forte, sem corrimão, e o piso tátil para no meio da calçada."
            className="mt-1.5 w-full rounded-md border border-input bg-background px-3 py-2.5 text-sm outline-none focus-visible:border-ring"
          />
          {form.formState.errors.description ? (
            <p className="mt-1 text-xs font-semibold text-destructive">{form.formState.errors.description.message}</p>
          ) : null}
        </div>

        <fieldset>
          <legend className="text-sm font-semibold">Impacto da barreira</legend>
          <div className="mt-2 flex flex-wrap gap-3">
            {(
              [
                ["baixa", "Dificulta"],
                ["media", "Exige apoio de outra pessoa"],
                ["alta", "Impede totalmente"],
              ] as const
            ).map(([value, label]) => (
              <label key={value} className="flex items-center gap-2 rounded-md border border-border px-3 py-2 text-sm">
                <input type="radio" value={value} {...form.register("severity")} className="accent-primary" />
                {label}
              </label>
            ))}
          </div>
        </fieldset>

        <div>
          <label htmlFor="email" className="text-sm font-semibold">
            E-mail <span className="font-normal text-muted-foreground">(opcional, para devolver o resultado)</span>
          </label>
          <input
            id="email"
            type="email"
            {...form.register("email")}
            aria-invalid={Boolean(form.formState.errors.email)}
            className="mt-1.5 w-full rounded-md border border-input bg-background px-3 py-2.5 text-sm outline-none focus-visible:border-ring"
          />
          {form.formState.errors.email ? (
            <p className="mt-1 text-xs font-semibold text-destructive">{form.formState.errors.email.message}</p>
          ) : null}
        </div>

        <button
          type="submit"
          className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-transform hover:-translate-y-0.5"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
          Enviar relato
        </button>
      </form>
    </div>
  );
}
