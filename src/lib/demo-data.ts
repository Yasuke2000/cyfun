// Stable demo data with seeded pseudo-random values
// This ensures the dashboard looks consistent between renders

import { CYFUN_CONTROLS } from "@/lib/cyfun/controls";
import type {
  ComplianceCheckResult,
  ComplianceStatus,
  CyFunFunction,
} from "@/lib/cyfun/types";

// Seeded PRNG for consistent demo data
function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 16807 + 0) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

// Predefined realistic scores per control (hand-tuned for a typical SME)
const REALISTIC_SCORES: Record<string, { status: ComplianceStatus; score: number }> = {
  "ID.AM-1": { status: "partially_compliant", score: 72 },
  "ID.AM-2": { status: "partially_compliant", score: 65 },
  "ID.AM-3": { status: "not_assessed", score: 0 },
  "ID.AM-5": { status: "not_assessed", score: 0 },
  "ID.GV-1": { status: "non_compliant", score: 30 },
  "ID.GV-3": { status: "partially_compliant", score: 55 },
  "ID.GV-4": { status: "non_compliant", score: 25 },
  "ID.RA-1": { status: "partially_compliant", score: 60 },
  "ID.RA-5": { status: "non_compliant", score: 20 },
  "PR.AC-1": { status: "partially_compliant", score: 78 },
  "PR.AC-2": { status: "compliant", score: 95 },
  "PR.AC-3(a)": { status: "partially_compliant", score: 70 },
  "PR.AC-3(b)": { status: "partially_compliant", score: 82 },
  "PR.AC-4(a)": { status: "partially_compliant", score: 75 },
  "PR.AC-4(b)": { status: "partially_compliant", score: 68 },
  "PR.AC-4(c)": { status: "non_compliant", score: 45 },
  "PR.AC-4(d)": { status: "non_compliant", score: 35 },
  "PR.AC-5(a)": { status: "compliant", score: 98 },
  "PR.AC-5(b)": { status: "not_assessed", score: 0 },
  "PR.AT-1": { status: "non_compliant", score: 40 },
  "PR.DS-3": { status: "not_assessed", score: 0 },
  "PR.IP-4": { status: "partially_compliant", score: 70 },
  "PR.IP-11": { status: "not_assessed", score: 0 },
  "PR.MA-1": { status: "compliant", score: 92 },
  "PR.PT-1": { status: "compliant", score: 96 },
  "PR.PT-4": { status: "partially_compliant", score: 75 },
  "DE.AE-3": { status: "partially_compliant", score: 80 },
  "DE.CM-1": { status: "partially_compliant", score: 65 },
  "DE.CM-3": { status: "compliant", score: 90 },
  "DE.CM-4": { status: "compliant", score: 97 },
  "RS.RP-1": { status: "non_compliant", score: 15 },
  "RS.CO-3": { status: "not_assessed", score: 0 },
  "RS.IM-1": { status: "not_assessed", score: 0 },
  "RC.RP-1": { status: "non_compliant", score: 10 },
};

export function generateDemoResults(): ComplianceCheckResult[] {
  return CYFUN_CONTROLS.map((control) => {
    const preset = REALISTIC_SCORES[control.id] || {
      status: "not_assessed" as ComplianceStatus,
      score: 0,
    };
    const total = control.automationLevel === "manual" ? 1 : 20;
    const compliant = Math.floor((preset.score / 100) * total);

    const findings =
      preset.status === "non_compliant" || preset.status === "partially_compliant"
        ? [
            {
              id: `demo-${control.id}`,
              severity: (preset.score < 50 ? "high" : "medium") as
                | "critical"
                | "high"
                | "medium"
                | "low"
                | "info",
              title: `Improvement needed: ${control.requirement}`,
              description: `Current implementation does not fully meet the requirements of ${control.id}.`,
              recommendation: control.remediationGuidance,
            },
          ]
        : [];

    return {
      controlId: control.id,
      status: preset.status,
      score: preset.score,
      totalItems: total,
      compliantItems: compliant,
      details:
        preset.status === "not_assessed"
          ? "Awaiting manual attestation"
          : `${compliant}/${total} items compliant`,
      findings,
      documentationMaturity: Math.min(
        5,
        Math.max(1, Math.ceil(preset.score / 25))
      ) as 1 | 2 | 3 | 4 | 5,
      implementationMaturity: Math.min(
        5,
        Math.max(1, Math.ceil(preset.score / 25))
      ) as 1 | 2 | 3 | 4 | 5,
      checkedAt: new Date(),
    };
  });
}

// Stable trend data simulating 12 months of improvement
export function generateDemoTrends(): { date: string; score: number }[] {
  const baseScores = [38, 40, 42, 47, 50, 52, 56, 58, 61, 63, 65, 68];
  const now = new Date();

  return baseScores.map((score, i) => {
    const date = new Date(now);
    date.setMonth(date.getMonth() - (11 - i));
    return {
      date: date.toLocaleDateString("en-US", {
        month: "short",
        year: "2-digit",
      }),
      score,
    };
  });
}

export function generateFunctionTrends(): Record<
  string,
  { date: string; score: number }[]
> {
  const now = new Date();
  const months = Array.from({ length: 12 }, (_, i) => {
    const d = new Date(now);
    d.setMonth(d.getMonth() - (11 - i));
    return d.toLocaleDateString("en-US", { month: "short", year: "2-digit" });
  });

  return {
    Identify: months.map((date, i) => ({ date, score: 25 + i * 3 })),
    Protect: months.map((date, i) => ({ date, score: 45 + i * 3 })),
    Detect: months.map((date, i) => ({ date, score: 50 + i * 4 })),
    Respond: months.map((date, i) => ({ date, score: 10 + i * 2 })),
    Recover: months.map((date, i) => ({ date, score: 5 + i * 2 })),
  };
}

export function calculateDemoFunctionScores(
  results: ComplianceCheckResult[]
): Record<CyFunFunction, number> {
  const functions: CyFunFunction[] = [
    "Identify",
    "Protect",
    "Detect",
    "Respond",
    "Recover",
  ];

  const scores = {
    Identify: 0,
    Protect: 0,
    Detect: 0,
    Respond: 0,
    Recover: 0,
  } as Record<CyFunFunction, number>;

  for (const fn of functions) {
    const fnControls = CYFUN_CONTROLS.filter((c) => c.function === fn);
    const fnResults = results.filter((r) =>
      fnControls.some((c) => c.id === r.controlId)
    );

    const assessed = fnResults.filter((r) => r.status !== "not_assessed");
    if (assessed.length === 0) continue;

    (scores as Record<string, number>)[fn] = Math.round(
      assessed.reduce((sum, r) => sum + r.score, 0) / assessed.length
    );
  }

  return scores;
}

export function calculateDemoControlCounts(
  results: ComplianceCheckResult[]
): Record<CyFunFunction, { total: number; assessed: number }> {
  const functions: CyFunFunction[] = [
    "Identify",
    "Protect",
    "Detect",
    "Respond",
    "Recover",
  ];

  const counts = {
    Identify: { total: 0, assessed: 0 },
    Protect: { total: 0, assessed: 0 },
    Detect: { total: 0, assessed: 0 },
    Respond: { total: 0, assessed: 0 },
    Recover: { total: 0, assessed: 0 },
  } as Record<CyFunFunction, { total: number; assessed: number }>;

  for (const fn of functions) {
    const fnControls = CYFUN_CONTROLS.filter((c) => c.function === fn);
    (counts as Record<string, { total: number; assessed: number }>)[fn] = {
      total: fnControls.length,
      assessed: results.filter(
        (r) =>
          fnControls.some((c) => c.id === r.controlId) &&
          r.status !== "not_assessed"
      ).length,
    };
  }

  return counts;
}
