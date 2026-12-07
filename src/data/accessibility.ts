/**
 * Domain model + audit dataset for the urban accessibility map.
 *
 * Everything the UI shows is derived from this module so the scoring rules can
 * be unit-tested without a browser (see src/test/accessibility.test.ts).
 */

export type AccessStatus = "ok" | "warn" | "bad";

export type AccessCategory =
  | "transporte"
  | "calcada"
  | "rampa"
  | "piso-tatil"
  | "banheiro"
  | "saude"
  | "equipamento"
  | "lazer"
  | "estacionamento";

export type AccessPoint = {
  id: string;
  name: string;
  category: AccessCategory;
  status: AccessStatus;
  /** Audit score 0–100; status is always derived from it. */
  score: number;
  address: string;
  district: string;
  lat: number;
  lng: number;
  notes: string;
  /** ISO date of the last field audit. */
  lastUpdate: string;
  reports: number;
};

export const CATEGORY_LABELS: Record<AccessCategory, string> = {
  transporte: "Transporte",
  calcada: "Calçada",
  rampa: "Rampa / acesso",
  "piso-tatil": "Piso tátil",
  banheiro: "Banheiro acessível",
  saude: "Saúde",
  equipamento: "Equipamento público",
  lazer: "Lazer",
  estacionamento: "Estacionamento PCD",
};

export const CATEGORY_ICONS: Record<AccessCategory, string> = {
  transporte: "🚇",
  calcada: "🚶",
  rampa: "♿",
  "piso-tatil": "⬛",
  banheiro: "🚻",
  saude: "🏥",
  equipamento: "🏛️",
  lazer: "🌳",
  estacionamento: "🅿️",
};

export const STATUS_LABELS: Record<AccessStatus, string> = {
  ok: "Acessível",
  warn: "Parcial",
  bad: "Crítico",
};

export const STATUS_HINTS: Record<AccessStatus, string> = {
  ok: "Atende os critérios de uso independente.",
  warn: "Uso possível com dificuldade ou apoio de terceiros.",
  bad: "Impede o uso independente do espaço.",
};

/** Score thresholds that separate the three audit states. */
export const SCORE_THRESHOLDS = { ok: 75, warn: 45 } as const;

export function statusFromScore(score: number): AccessStatus {
  if (score >= SCORE_THRESHOLDS.ok) return "ok";
  if (score >= SCORE_THRESHOLDS.warn) return "warn";
  return "bad";
}

export function clampScore(score: number): number {
  return Math.max(0, Math.min(100, Math.round(score)));
}

export function averageScore(points: readonly AccessPoint[]): number {
  if (points.length === 0) return 0;
  const total = points.reduce((sum, point) => sum + clampScore(point.score), 0);
  return Math.round(total / points.length);
}

export function countByStatus(points: readonly AccessPoint[]): Record<AccessStatus, number> {
  const counts: Record<AccessStatus, number> = { ok: 0, warn: 0, bad: 0 };
  for (const point of points) counts[statusFromScore(point.score)] += 1;
  return counts;
}

export type PointFilter = {
  query?: string;
  categories?: readonly AccessCategory[];
  statuses?: readonly AccessStatus[];
};

export function filterPoints(points: readonly AccessPoint[], filter: PointFilter): AccessPoint[] {
  const query = (filter.query ?? "").trim().toLowerCase();
  const categories = filter.categories ?? [];
  const statuses = filter.statuses ?? [];

  return points.filter((point) => {
    if (categories.length > 0 && !categories.includes(point.category)) return false;
    if (statuses.length > 0 && !statuses.includes(point.status)) return false;
    if (query.length > 0) {
      const haystack = `${point.name} ${point.address} ${point.district} ${CATEGORY_LABELS[point.category]}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });
}

export function sortByScore(points: readonly AccessPoint[], order: "asc" | "desc" = "desc"): AccessPoint[] {
  const sorted = [...points].sort((a, b) => a.score - b.score);
  return order === "desc" ? sorted.reverse() : sorted;
}

/** Bounding box of the demo city; used by the map and by the data integrity test. */
export const CITY_BOUNDS = {
  name: "São Paulo",
  center: [-23.5558, -46.6396] as [number, number],
  zoom: 12,
  south: -23.62,
  west: -46.7,
  north: -23.5,
  east: -46.58,
};

export const ACCESS_POINTS: readonly AccessPoint[] = [
  {
    id: "metro-se",
    name: "Estação Sé — Metrô",
    category: "transporte",
    status: "ok",
    score: 88,
    address: "Praça da Sé, s/n",
    district: "Sé",
    lat: -23.5501,
    lng: -46.6331,
    notes: "Elevadores em operação, piso tátil contínuo e sinalização em braile nos corrimãos.",
    lastUpdate: "2026-10-14",
    reports: 41,
  },
  {
    id: "metro-trianon",
    name: "Estação Trianon-Masp",
    category: "transporte",
    status: "ok",
    score: 82,
    address: "Av. Brigadeiro Luís Antônio, 1220",
    district: "Bela Vista",
    lat: -23.5614,
    lng: -46.6551,
    notes: "Elevador e plataformas com aviso sonoro de chegada do trem.",
    lastUpdate: "2026-11-02",
    reports: 27,
  },
  {
    id: "masp",
    name: "MASP — Museu de Arte de São Paulo",
    category: "equipamento",
    status: "ok",
    score: 91,
    address: "Av. Paulista, 1578",
    district: "Bela Vista",
    lat: -23.5614,
    lng: -46.6559,
    notes: "Rampas largas, elevadores com braile, audiodescrição e cadeiras de rodas emprestadas.",
    lastUpdate: "2026-11-20",
    reports: 33,
  },
  {
    id: "parque-trianon",
    name: "Parque Trianon",
    category: "lazer",
    status: "warn",
    score: 58,
    address: "Av. Paulista, 1987",
    district: "Bela Vista",
    lat: -23.5607,
    lng: -46.6545,
    notes: "Trilha principal plana, mas o piso tátil interrompe na entrada da alameda central.",
    lastUpdate: "2026-09-28",
    reports: 12,
  },
  {
    id: "praca-se",
    name: "Praça da Sé",
    category: "calcada",
    status: "bad",
    score: 28,
    address: "Praça da Sé, s/n",
    district: "Sé",
    lat: -23.5503,
    lng: -46.634,
    notes: "Rampas quebradas, mobiliário sobre a rota tátil e desníveis sem sinalização.",
    lastUpdate: "2026-11-08",
    reports: 54,
  },
  {
    id: "terminal-bandeira",
    name: "Terminal Bandeira",
    category: "transporte",
    status: "warn",
    score: 52,
    address: "Praça Adolfo Kiderly, s/n",
    district: "Centro",
    lat: -23.5465,
    lng: -46.6417,
    notes: "Piso tátil existente, mas sem anúncio sonoro de linha em três plataformas.",
    lastUpdate: "2026-10-30",
    reports: 19,
  },
  {
    id: "biblioteca-mario",
    name: "Biblioteca Mário de Andrade",
    category: "equipamento",
    status: "warn",
    score: 61,
    address: "R. Consolação, 94",
    district: "Centro",
    lat: -23.5463,
    lng: -46.6453,
    notes: "Elevador funcional; o acervo em braile fica em sala sem rota tátil até o balcão.",
    lastUpdate: "2026-08-19",
    reports: 9,
  },
  {
    id: "theatro-municipal",
    name: "Theatro Municipal",
    category: "equipamento",
    status: "bad",
    score: 34,
    address: "Praça Ramos de Azevedo, s/n",
    district: "Centro",
    lat: -23.5456,
    lng: -46.6427,
    notes: "Acesso por escadaria; a rampa lateral fica trancada fora do horário de bilheteria.",
    lastUpdate: "2026-10-05",
    reports: 22,
  },
  {
    id: "hc",
    name: "Hospital das Clínicas",
    category: "saude",
    status: "ok",
    score: 79,
    address: "Av. Dr. Enéas Carvalho de Aguiar, 255",
    district: "Cerqueira César",
    lat: -23.557,
    lng: -46.669,
    notes: "Rampas em todas as entradas principais e vagas PCD demarcadas no térreo.",
    lastUpdate: "2026-11-11",
    reports: 30,
  },
  {
    id: "metro-consolacao",
    name: "Estação Consolação",
    category: "transporte",
    status: "bad",
    score: 31,
    address: "Av. Paulista, 2000",
    district: "Bela Vista",
    lat: -23.5549,
    lng: -46.653,
    notes: "Elevador interditado há meses; a única alternativa é a escada fixa.",
    lastUpdate: "2026-11-25",
    reports: 63,
  },
  {
    id: "piso-tatil-paulista",
    name: "Calçada Av. Paulista — trecho norte",
    category: "piso-tatil",
    status: "warn",
    score: 64,
    address: "Av. Paulista, 1000 a 1500",
    district: "Bela Vista",
    lat: -23.562,
    lng: -46.652,
    notes: "Piso tátil contínuo, porém obstruído por postes e caçambas em quatro pontos.",
    lastUpdate: "2026-09-12",
    reports: 16,
  },
  {
    id: "anhangabau",
    name: "Passarela Vale do Anhangabaú",
    category: "rampa",
    status: "bad",
    score: 22,
    address: "Vale do Anhangabaú, s/n",
    district: "Centro",
    lat: -23.543,
    lng: -46.64,
    notes: "Rampa com inclinação estimada acima de 12% e sem corrimão duplo.",
    lastUpdate: "2026-10-21",
    reports: 38,
  },
  {
    id: "buenos-aires",
    name: "Parque Buenos Aires",
    category: "lazer",
    status: "warn",
    score: 55,
    address: "R. Marquês de São Vicente, 160",
    district: "Consolação",
    lat: -23.551,
    lng: -46.656,
    notes: "Banheiro acessível sinalizado, mas em manutenção desde setembro.",
    lastUpdate: "2026-09-02",
    reports: 11,
  },
  {
    id: "patio-paulista",
    name: "Shopping Pátio Paulista",
    category: "estacionamento",
    status: "ok",
    score: 77,
    address: "R. Treze de Maio, 1947",
    district: "Bela Vista",
    lat: -23.558,
    lng: -46.658,
    notes: "Vagas PCD próximas à entrada com rota nivelada até a bilheteria.",
    lastUpdate: "2026-11-17",
    reports: 8,
  },
  {
    id: "banheiro-vasco",
    name: "Banheiro público Rua Vasco da Gama",
    category: "banheiro",
    status: "bad",
    score: 18,
    address: "R. Vasco da Gama, s/n",
    district: "Centro",
    lat: -23.5478,
    lng: -46.6385,
    notes: "Porta de 0,70 m de vão livre, sem barras de apoio e sem sinalização sonora.",
    lastUpdate: "2026-08-30",
    reports: 25,
  },
  {
    id: "ciclofaixa",
    name: "Ciclofaixa Paulista",
    category: "calcada",
    status: "warn",
    score: 49,
    address: "Av. Paulista, 500 a 2500",
    district: "Bela Vista",
    lat: -23.563,
    lng: -46.65,
    notes: "Sinalização no solo, mas a faixa cruza a rota tátil sem rebaixamento.",
    lastUpdate: "2026-10-09",
    reports: 14,
  },
] as const;

export type CityStat = { label: string; value: string; hint: string };

export function cityStats(points: readonly AccessPoint[] = ACCESS_POINTS): CityStat[] {
  const counts = countByStatus(points);
  const districts = new Set(points.map((point) => point.district));
  const accessibleShare = points.length === 0 ? 0 : Math.round((counts.ok / points.length) * 100);

  return [
    { label: "Pontos auditados", value: String(points.length), hint: "vistorias em campo" },
    { label: "Totalmente acessíveis", value: `${accessibleShare}%`, hint: "nota acima de 75" },
    { label: "Situação crítica", value: String(counts.bad), hint: "impedem uso independente" },
    { label: "Bairros cobertos", value: String(districts.size), hint: "regiões no mapa" },
  ];
}
