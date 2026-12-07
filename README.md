# Rota Livre — Mapa de Acessibilidade Urbana

![status](https://img.shields.io/badge/status-entrega_acadêmica-0e5aa7)
![stack](https://img.shields.io/badge/stack-React%2019%20%C2%B7%20TanStack%20Start%20%C2%B7%20Tailwind%20v4-1f2937)
![deploy](https://img.shields.io/badge/deploy-Vercel-000000)

Projeto desenvolvido para a disciplina de **Engenharia de Software III**.

O Rota Livre audita calçadas, rampas, pisos táteis, estações, banheiros públicos e equipamentos urbanos e devolve uma **nota de 0 a 100** para cada ponto. A situação — acessível, parcial ou crítica — é sempre derivada dessa nota, nunca de uma opinião isolada. O mapa mostra onde uma pessoa consegue passar sozinha e onde ela não consegue.

> Projeto acadêmico. Os dados são **sintéticos** e servem apenas para demonstrar o produto.

---

## Sumário

1. [Funcionalidades](#funcionalidades)
2. [Tecnologias](#tecnologias)
3. [Estrutura do projeto](#estrutura-do-projeto)
4. [Rodando localmente](#rodando-localmente)
5. [Testes](#testes)
6. [Publicando no Vercel](#publicando-no-vercel)
7. [Publicando no GitHub](#publicando-no-github)
8. [Documentação de engenharia](#documentação-de-engenharia)
9. [Licença](#licença)

---

## Funcionalidades

| Funcionalidade | Onde | O que faz |
| --- | --- | --- |
| Mapa da cidade | `/` | Mostra os pontos auditados sobre OpenStreetMap, com filtro por situação |
| Lista com busca | `/pontos` | Busca por nome/endereço/bairro, filtro por tipo e por situação, ordenação por nota |
| Detalhe do ponto | cartões e popups | Nota, endereço, observações da vistoria e número de relatos |
| Relatar barreira | `/relatar` | Formulário validado que registra um novo ponto para vistoria |
| Metodologia | `/sobre` | Os 12 critérios da nota, escopo, base normativa e stack |
| Acessibilidade | tudo | Foco sempre visível, contraste alto, `aria-*`, skip link, `prefers-reduced-motion` |

### Regra de nota

Doze critérios somam 100 pontos. A situação é derivada da nota:

```text
nota >= 75  ->  Acessível
nota >= 45  ->  Parcial
nota <  45  ->  Crítico
```

A regra vive em `src/data/accessibility.ts` (`statusFromScore`) e é coberta por testes.

---

## Tecnologias

| Camada | Escolha | Por quê |
| --- | --- | --- |
| Framework | React 19 + TanStack Start (Vite 8) | SSR, roteamento por arquivo e deploy em um só pacote |
| Roteamento | TanStack Router | Rotas tipadas e `head()` por página |
| Estilo | Tailwind CSS v4 | Tokens `oklch` em um único arquivo (`src/styles.css`) |
| Mapa | Leaflet + OpenStreetMap | Gratuito, sem chave de API, tiles abertos |
| Formulários | react-hook-form + Zod | Validação declarativa e tipada |
| Feedback | Sonner | Toasts acessíveis |
| Testes | Vitest + Testing Library | Testes de regra de negócio e de rota |
| Hospedagem | Vercel | Deploy contínuo a partir do GitHub |

---

## Estrutura do projeto

```text
.
├── docs/
│   ├── requisitos.md        # requisitos funcionais, não funcionais, personas
│   └── uml.md               # casos de uso, classes, sequência, ER
├── public/
├── src/
│   ├── components/
│   │   ├── access-map.tsx   # Leaflet carregado sob demanda (browser-only)
│   │   ├── point-card.tsx   # cartão de um ponto auditado
│   │   ├── site-header.tsx  # navegação, skip link, menu mobile
│   │   ├── site-footer.tsx
│   │   └── status-badge.tsx # selo de situação com ícone + texto
│   ├── data/
│   │   └── accessibility.ts # modelo de domínio, dados e regras de nota
│   ├── routes/
│   │   ├── __root.tsx       # shell, fontes, metadados, layout
│   │   ├── index.tsx        # /
│   │   ├── pontos.tsx       # /pontos
│   │   ├── relatar.tsx      # /relatar
│   │   └── sobre.tsx        # /sobre
│   ├── test/
│   │   ├── accessibility.test.ts
│   │   └── app-routing.test.tsx
│   ├── lib/
│   ├── styles.css           # design system (tokens oklch)
│   └── router.tsx
├── package.json
└── vite.config.ts
```

---

## Rodando localmente

Pré-requisito: **Node 20+** e **Bun** (ou npm).

```bash
# instalar dependências
bun install          # ou: npm install

# servidor de desenvolvimento em http://localhost:8080
bun run dev          # ou: npm run dev

# build de produção
bun run build        # ou: npm run build
```

---

## Testes

```bash
bun run test         # ou: npm test
```

O que é testado:

- `statusFromScore` — as fronteiras 75 e 45;
- `clampScore` — nota fora do intervalo 0–100;
- `averageScore` — média arredondada e lista vazia;
- `countByStatus` — cada ponto em exatamente um grupo;
- `filterPoints` — busca, filtro por tipo, filtro por situação e combinações;
- `sortByScore` — ordenação sem alterar o array de entrada;
- integridade do conjunto de dados — ids únicos, situação coerente com a nota e coordenadas dentro dos limites de São Paulo.

---

## Publicando no Vercel

O build usa **Nitro**, que detecta a plataforma sozinho. Na Vercel, o preset `vercel`
gera a saída `.vercel/output` (Vercel Build Output API), lida automaticamente.

### Opção A — deploy contínuo pelo GitHub (recomendado)

1. Suba o código para um repositório no GitHub (veja a próxima seção).
2. Em [vercel.com/new](https://vercel.com/new), importe esse repositório.
3. A Vercel reconhece o preset **Vite**. Confirme:
   - **Build Command:** `npm run build`
   - **Output Directory:** deixe em branco
4. Em **Environment Variables**, adicione `NITRO_PRESET = vercel` (garante o alvo certo).
5. Clique em **Deploy**. Cada push na branch principal gera um novo deploy.

### Opção B — deploy direto da máquina

```bash
npm i -g vercel
vercel          # primeiro deploy: preview
vercel --prod   # publica em produção
```

### Se o build falhar na Vercel

- **`nitro isn't installed`** → rode `npm install` e confirme que `nitro` está em `devDependencies`.
- **página em branco** → confirme que `NITRO_PRESET=vercel` está nas variáveis de ambiente do projeto.
- **mapa sem tiles** → a Vercel não bloqueia o OpenStreetMap; verifique se algum bloqueador de
  anúncios do navegador está cortando `tile.openstreetmap.org`.

---

## Publicando no GitHub

O projeto é um repositório comum de front-end, então qualquer fluxo padrão funciona:

```bash
git init
git add .
git commit -m "feat: Rota Livre — mapa de acessibilidade urbana"
git branch -M main
git remote add origin https://github.com/<seu-usuario>/rotalivrefinal2.git
git push -u origin main
```

Depois é só apontar a Vercel para esse repositório.

---

## Documentação de engenharia

| Documento | Arquivo |
| --- | --- |
| Requisitos (funcionais, não funcionais, personas, escopo) | [`docs/requisitos.md`](docs/requisitos.md) |
| Diagramas UML (casos de uso, classes, sequência, ER, componentes) | [`docs/uml.md`](docs/uml.md) |

Os diagramas estão em **Mermaid**, então o GitHub os renderiza direto na página do arquivo.

---

## Licença

MIT — uso acadêmico livre.

---

Mapas © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors.
Fonte de leitura: **Atkinson Hyperlegible** (Braille Institute), escolhida por legibilidade
para pessoas com baixa visão.
