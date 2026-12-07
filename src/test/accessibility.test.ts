import { describe, expect, it } from "vitest";

import {
  ACCESS_POINTS,
  CITY_BOUNDS,
  averageScore,
  clampScore,
  countByStatus,
  filterPoints,
  sortByScore,
  statusFromScore,
  type AccessPoint,
} from "@/data/accessibility";

function point(overrides: Partial<AccessPoint> = {}): AccessPoint {
  const base: AccessPoint = {
    id: "p",
    name: "Ponto",
    category: "calcada",
    status: "warn",
    score: 50,
    address: "Rua A, 1",
    district: "Centro",
    lat: -23.55,
    lng: -46.64,
    notes: "x",
    lastUpdate: "2026-01-01",
    reports: 1,
  };
  const merged = { ...base, ...overrides };
  // RN-01: the status is always derived from the score, so test points follow the same rule.
  return { ...merged, status: statusFromScore(merged.score) };
}

describe("statusFromScore", () => {
  it("uses the documented thresholds", () => {
    expect(statusFromScore(100)).toBe("ok");
    expect(statusFromScore(75)).toBe("ok");
    expect(statusFromScore(74)).toBe("warn");
    expect(statusFromScore(45)).toBe("warn");
    expect(statusFromScore(44)).toBe("bad");
    expect(statusFromScore(0)).toBe("bad");
  });
});

describe("clampScore", () => {
  it("keeps the score inside the 0-100 range and rounds it", () => {
    expect(clampScore(120)).toBe(100);
    expect(clampScore(-8)).toBe(0);
    expect(clampScore(62.4)).toBe(62);
  });
});

describe("averageScore", () => {
  it("returns 0 when there is nothing to average", () => {
    expect(averageScore([])).toBe(0);
  });

  it("returns the rounded mean of the given scores", () => {
    expect(averageScore([point({ score: 80 }), point({ score: 50 })])).toBe(65);
    expect(averageScore([point({ score: 80 }), point({ score: 51 })])).toBe(66);
  });
});

describe("countByStatus", () => {
  it("counts each point in exactly one bucket", () => {
    const counts = countByStatus([
      point({ score: 90 }),
      point({ score: 60 }),
      point({ score: 60 }),
      point({ score: 10 }),
    ]);
    expect(counts).toEqual({ ok: 1, warn: 2, bad: 1 });
  });
});

describe("filterPoints", () => {
  const points = [
    point({ id: "a", name: "Estação Sé", district: "Sé", category: "transporte", score: 88 }),
    point({ id: "b", name: "Praça da Sé", district: "Sé", category: "calcada", score: 28 }),
    point({ id: "c", name: "Parque Trianon", district: "Bela Vista", category: "lazer", score: 58 }),
  ];

  it("returns everything when no filter is set", () => {
    expect(filterPoints(points, {})).toHaveLength(3);
  });

  it("filters by status", () => {
    const result = filterPoints(points, { statuses: ["bad"] });
    expect(result.map((p) => p.id)).toEqual(["b"]);
  });

  it("filters by category", () => {
    const result = filterPoints(points, { categories: ["transporte", "lazer"] });
    expect(result.map((p) => p.id)).toEqual(["a", "c"]);
  });

  it("searches name, address and district case-insensitively", () => {
    expect(filterPoints(points, { query: "sé" }).map((p) => p.id)).toEqual(["a", "b"]);
    expect(filterPoints(points, { query: "  BELA  " }).map((p) => p.id)).toEqual(["c"]);
  });

  it("combines filters", () => {
    expect(filterPoints(points, { query: "sé", statuses: ["ok"] }).map((p) => p.id)).toEqual(["a"]);
  });
});

describe("sortByScore", () => {
  it("orders from the worst to the best without mutating the input", () => {
    const input = [point({ score: 40 }), point({ score: 90 }), point({ score: 60 })];
    const ascending = sortByScore(input, "asc");
    expect(ascending.map((p) => p.score)).toEqual([40, 60, 90]);
    expect(input.map((p) => p.score)).toEqual([40, 90, 60]);
    expect(sortByScore(input, "desc").map((p) => p.score)).toEqual([90, 60, 40]);
  });
});

describe("audit dataset", () => {
  it("has no duplicated ids", () => {
    const ids = ACCESS_POINTS.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("derives every status from its own score", () => {
    for (const p of ACCESS_POINTS) {
      expect(p.status).toBe(statusFromScore(p.score));
    }
  });

  it("keeps every coordinate inside the city bounds", () => {
    for (const p of ACCESS_POINTS) {
      expect(p.lat).toBeGreaterThan(CITY_BOUNDS.south);
      expect(p.lat).toBeLessThan(CITY_BOUNDS.north);
      expect(p.lng).toBeGreaterThan(CITY_BOUNDS.west);
      expect(p.lng).toBeLessThan(CITY_BOUNDS.east);
    }
  });

  it("carries at least 12 audited points", () => {
    expect(ACCESS_POINTS.length).toBeGreaterThanOrEqual(12);
  });
});
