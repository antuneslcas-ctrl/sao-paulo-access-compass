import { createFileRoute, Link } from "@tanstack/react-router";
import { BookOpen, Github, Layers, Scale } from "lucide-react";

import { SCORE_THRESHOLDS } from "@/data/accessibility";

export const Route = createFileRoute("/sobre")({
  head: () => ({
    meta: [
      { title: "Metodologia — Rota Livre" },
      {
        name: "description",
        content: "Critérios de auditoria, pesos da nota, escopo e referências do projeto Rota Livre.",
      },
      { property: "og:title", content: "Metodologia — Rota Livre" },
      {
        property: "og:description",
        content: "Como a nota de acessibilidade de cada ponto é calculada e o que o projeto não cobre.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SobrePage,
});

const CRITERIA = [
  { name: "Piso regular e antiderrapante", weight: 12 },
  { name: "Largura livre mínima de 1,20 m", weight: 12 },
  { name: "Rampas com inclinação até 8,33%", weight: 12 },
  { name: "Piso tátil de alerta e direcional", weight: 10 },
  { name: "Sinalização em braile", weight: 8 },
  { name: "Aviso sonoro em sinalização", weight: 8 },
  { name: "Tempo de travessia compatível", weight: 8 },
  { name: "Corrimão duplo contínuo", weight: 8 },
  { name: "Banheiro com barras de apoio", weight: 8 },
  { name: "Vagas PCD próximas à entrada", weight: 7 },
  { name: "Iluminação adequada do percurso", weight: 4 },
  { name: "Mobiliário fora da rota acessível", weight: 3 },
];

const STACK = [
  ["Interface", "React 19 + TanStack Start + TanStack Router"],
  ["Estilo", "Tailwind CSS v4 com tokens oklch"],
  ["Mapa", "Leaflet com camadas do OpenStreetMap"],
  ["Formulários", "react-hook-form + Zod"],
  ["Testes", "Vitest + Testing Library"],
  ["Deploy", "Vercel"],
];

function SobrePage() {
  return (
    <div className="mx-auto max-w-4xl px-5 py-12">
      <header>
        <h1 className="font-display text-4xl font-semibold">Sobre o projeto</h1>
        <p className="mt-3 text-lg leading-relaxed text-muted-foreground">
          O Rota Livre nasceu de uma pergunta simples: uma pessoa em cadeira de rodas, com baixa visão ou com criança no
          colo consegue chegar sozinha até este endereço? Cada ponto auditado recebe uma nota de 0 a 100 a partir de um
          checklist fixo, e a situação é derivada dessa nota — nunca de uma opinião solta.
        </p>
      </header>

      <section className="mt-12">
        <h2 className="flex items-center gap-2 font-display text-2xl font-semibold">
          <Scale className="h-5 w-5 text-primary" aria-hidden="true" />
          Como a nota é calculada
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Doze critérios somam 100 pontos. A situação é derivada da nota: acessível a partir de{" "}
          {SCORE_THRESHOLDS.ok}, parcial a partir de {SCORE_THRESHOLDS.warn} e crítica abaixo disso.
        </p>
        <ul className="mt-5 divide-y divide-border overflow-hidden rounded-lg border border-border bg-card">
          {CRITERIA.map((criterion) => (
            <li key={criterion.name} className="flex items-center justify-between gap-4 px-4 py-3 text-sm">
              <span>{criterion.name}</span>
              <span className="font-mono text-xs font-bold text-muted-foreground">{criterion.weight} pts</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-12 grid gap-6 sm:grid-cols-2">
        <div className="rounded-lg border border-border bg-card p-5">
          <h2 className="flex items-center gap-2 font-display text-xl font-semibold">
            <Layers className="h-5 w-5 text-primary" aria-hidden="true" />
            Escopo
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Cobrimos o espaço público e o acesso a equipamentos de uso coletivo: calçadas, rampas, pisos táteis,
            transporte, banheiros públicos, saúde, lazer e estacionamento PCD.
          </p>
        </div>
        <div className="rounded-lg border border-border bg-card p-5">
          <h2 className="font-display text-xl font-semibold">Fora do escopo</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Avaliação de interiores privados, laudo técnico de engenharia, rota porta a porta e qualquer uso comercial
            dos dados. Este é um projeto acadêmico com dados sintéticos.
          </p>
        </div>
      </section>

      <section className="mt-12">
        <h2 className="flex items-center gap-2 font-display text-2xl font-semibold">
          <BookOpen className="h-5 w-5 text-primary" aria-hidden="true" />
          Base normativa
        </h2>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">
          <li>NBR 9050:2020 — Acessibilidade a edificações, mobiliário, espaços e equipamentos urbanos.</li>
          <li>Lei Brasileira de Inclusão (Lei 13.146/2015), capítulos sobre direito ao transporte e à mobilidade.</li>
          <li>Manual de Calçadas do Município de São Paulo (PSP-CC-02).</li>
          <li>Recomendações de desenho universal do Centre for Universal Design.</li>
        </ul>
      </section>

      <section className="mt-12">
        <h2 className="font-display text-2xl font-semibold">Tecnologias</h2>
        <dl className="mt-4 grid gap-x-8 gap-y-3 sm:grid-cols-2">
          {STACK.map(([label, value]) => (
            <div key={label} className="flex items-baseline justify-between gap-4 border-b border-border pb-2 text-sm">
              <dt className="font-semibold">{label}</dt>
              <dd className="text-right text-muted-foreground">{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-12 rounded-xl border border-border bg-surface p-6">
        <h2 className="flex items-center gap-2 font-display text-xl font-semibold">
          <Github className="h-5 w-5" aria-hidden="true" />
          Repositório e documentação
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          O código está em github.com/lucas-antunes/rotalivrefinal2. A documentação de engenharia — requisitos,
          diagramas UML e o passo a passo de publicação no Vercel — está na pasta <code>docs/</code> do repositório.
        </p>
        <Link to="/" className="mt-4 inline-block text-sm font-semibold text-primary hover:underline">
          Voltar ao mapa
        </Link>
      </section>
    </div>
  );
}
