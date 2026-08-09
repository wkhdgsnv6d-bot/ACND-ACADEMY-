import type { Dimension } from "@/db/schema";

export const DIMENSIONS: Dimension[] = [
  "knowledge",
  "practical",
  "troubleshooting",
  "sales",
  "operations",
];

export const DIMENSION_LABELS: Record<Dimension, string> = {
  knowledge: "Knowledge",
  practical: "Practical",
  troubleshooting: "Troubleshooting",
  sales: "Sales",
  operations: "Operations",
};

export const DIMENSION_BLURB: Record<Dimension, string> = {
  knowledge: "Can you explain it correctly?",
  practical: "Can you actually build it?",
  troubleshooting: "Can you fix it when it breaks?",
  sales: "Can you sell and scope it?",
  operations: "Can you deliver and support it?",
};

export type Band = "weak" | "developing" | "nearly" | "competent" | "strong" | "untested";

export const BANDS: { band: Band; min: number; max: number; label: string }[] = [
  { band: "weak", min: 0, max: 49, label: "Weak" },
  { band: "developing", min: 50, max: 69, label: "Developing" },
  { band: "nearly", min: 70, max: 79, label: "Nearly competent" },
  { band: "competent", min: 80, max: 89, label: "Competent" },
  { band: "strong", min: 90, max: 100, label: "Strong" },
];

export function bandFor(score: number | null | undefined, samples = 1): Band {
  if (score == null || samples === 0) return "untested";
  const hit = BANDS.find((b) => score >= b.min && score <= b.max);
  return hit?.band ?? "weak";
}

export function bandLabel(band: Band): string {
  if (band === "untested") return "Untested";
  return BANDS.find((b) => b.band === band)?.label ?? "Weak";
}

/**
 * Rolling mastery update.
 *
 * Recent evidence matters more than old evidence, but a single lucky answer
 * should not jump you from Weak to Strong — so the weight of new evidence
 * decays as sample count grows, with a floor so mastery can always move.
 */
export function updateMastery(
  current: { score: number; samples: number } | null,
  observed: number,
  weight = 1,
): { score: number; samples: number } {
  if (!current || current.samples === 0) {
    return { score: round(observed), samples: Math.max(1, Math.round(weight)) };
  }
  const alpha = Math.max(0.15, weight / (current.samples + weight));
  const score = current.score * (1 - alpha) + observed * alpha;
  return { score: round(score), samples: current.samples + Math.max(1, Math.round(weight)) };
}

/**
 * Decay: knowledge you have not touched in a long time is not knowledge you
 * currently have. Applied on read, never written back, so nothing is lost.
 */
export function decayed(score: number, lastEvidenceAt: number | null | undefined): number {
  if (!lastEvidenceAt) return score;
  const days = (Date.now() / 1000 - lastEvidenceAt) / 86400;
  if (days <= 30) return score;
  const penalty = Math.min(20, (days - 30) * 0.15);
  return round(Math.max(0, score - penalty));
}

/**
 * A composite that refuses to let a strong multiple-choice score hide weak
 * hands-on ability: practical and troubleshooting are weighted heavily, and
 * the composite is capped by the weakest tested dimension plus a margin.
 */
export function compositeMastery(scores: Partial<Record<Dimension, number>>): number {
  const weights: Record<Dimension, number> = {
    knowledge: 1,
    practical: 2,
    troubleshooting: 1.5,
    sales: 1,
    operations: 1,
  };
  let sum = 0;
  let total = 0;
  const tested: number[] = [];
  for (const d of DIMENSIONS) {
    const v = scores[d];
    if (v == null) continue;
    sum += v * weights[d];
    total += weights[d];
    tested.push(v);
  }
  if (total === 0) return 0;
  const weighted = sum / total;
  const weakest = Math.min(...tested);
  return round(Math.min(weighted, weakest + 15));
}

function round(n: number) {
  return Math.round(n * 10) / 10;
}

export const BAND_TONE: Record<Band, string> = {
  untested: "muted",
  weak: "danger",
  developing: "warn",
  nearly: "warn",
  competent: "ok",
  strong: "good",
};
