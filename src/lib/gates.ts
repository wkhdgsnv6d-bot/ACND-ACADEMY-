import { and, asc, count, eq, inArray } from "drizzle-orm";

import { db } from "@/db";
import * as s from "@/db/schema";
import type { Dimension, GateKey } from "@/db/schema";
import { compositeMastery, decayed } from "./mastery";

/**
 * Gate and certification evaluation.
 *
 * Nothing here is self-declared. Every requirement resolves to evidence stored
 * elsewhere in the platform — a passed certification gate, a mastery score
 * backed by graded answers, a submitted lab, a scored project.
 */

export type RequirementStatus = {
  key: string;
  label: string;
  kind: string;
  ref: string;
  threshold: number;
  current: number;
  met: boolean;
  detail: string;
};

export type GateStatus = {
  id: number;
  slug: string;
  name: string;
  description: string;
  unlocks: string;
  termId: number | null;
  requirements: RequirementStatus[];
  metCount: number;
  totalCount: number;
  passed: boolean;
  pct: number;
};

export type CertificationStatus = {
  id: number;
  slug: string;
  name: string;
  summary: string;
  termId: number | null;
  gates: {
    key: GateKey;
    title: string;
    description: string;
    passMark: number;
    requires: string[];
    bestScore: number;
    passed: boolean;
    attempts: number;
  }[];
  moduleSlugs: string[];
  skillSlugs: string[];
  passedGates: number;
  certified: boolean;
  pct: number;
};

/* ------------------------------------------------------------------ */

export async function getCertificationStatuses(userId: number): Promise<CertificationStatus[]> {
  const certs = await db.select().from(s.certifications).orderBy(asc(s.certifications.orderIndex));
  const attempts = await db
    .select()
    .from(s.certificationAttempts)
    .where(eq(s.certificationAttempts.userId, userId));

  return certs.map((c) => {
    const mine = attempts.filter((a) => a.certificationId === c.id);
    const gates = (c.gates ?? []).map((g) => {
      const gateAttempts = mine.filter((a) => a.gate === g.key);
      const bestScore = gateAttempts.reduce((a, x) => Math.max(a, x.score), 0);
      return {
        ...g,
        bestScore,
        passed: gateAttempts.some((a) => a.status === "passed") || bestScore >= g.passMark,
        attempts: gateAttempts.length,
      };
    });
    const passedGates = gates.filter((g) => g.passed).length;
    return {
      id: c.id,
      slug: c.slug,
      name: c.name,
      summary: c.summary,
      termId: c.termId,
      gates,
      moduleSlugs: c.moduleSlugs ?? [],
      skillSlugs: c.skillSlugs ?? [],
      passedGates,
      certified: gates.length > 0 && passedGates === gates.length,
      pct: gates.length === 0 ? 0 : Math.round((passedGates / gates.length) * 100),
    };
  });
}

/* ------------------------------------------------------------------ */

export async function getGateStatuses(userId: number): Promise<GateStatus[]> {
  const gateRows = await db.select().from(s.gates).orderBy(asc(s.gates.orderIndex));
  const certStatuses = await getCertificationStatuses(userId);
  const certBySlug = new Map(certStatuses.map((c) => [c.slug, c]));

  // Pre-load everything the requirement kinds need.
  const [skillMastery, dimensionMastery, labPasses, projectScores, counts] = await Promise.all([
    loadSkillMastery(userId),
    loadDimensionMastery(userId),
    loadLabPasses(userId),
    loadProjectScores(userId),
    loadCounts(userId, certStatuses),
  ]);

  const resolved = new Map<string, boolean>();
  const out: GateStatus[] = [];

  // Two passes so gates can depend on other gates declared earlier.
  for (const g of gateRows) {
    const requirements: RequirementStatus[] = (g.requirements ?? []).map((req) => {
      const { current, detail } = evaluate(req, {
        certBySlug,
        skillMastery,
        dimensionMastery,
        labPasses,
        projectScores,
        counts,
        resolved,
      });
      return {
        key: req.key,
        label: req.label,
        kind: req.kind,
        ref: req.ref,
        threshold: req.threshold,
        current,
        met: current >= req.threshold,
        detail,
      };
    });

    const metCount = requirements.filter((r) => r.met).length;
    const passed = requirements.length > 0 && metCount === requirements.length;
    resolved.set(g.slug, passed);

    out.push({
      id: g.id,
      slug: g.slug,
      name: g.name,
      description: g.description,
      unlocks: g.unlocks,
      termId: g.termId,
      requirements,
      metCount,
      totalCount: requirements.length,
      passed,
      pct: requirements.length === 0 ? 0 : Math.round((metCount / requirements.length) * 100),
    });
  }

  return out;
}

type EvalContext = {
  certBySlug: Map<string, CertificationStatus>;
  skillMastery: Map<string, number>;
  dimensionMastery: Partial<Record<Dimension, number>>;
  labPasses: Set<string>;
  projectScores: Map<string, number>;
  counts: Record<string, number>;
  resolved: Map<string, boolean>;
};

function evaluate(
  req: { key: string; label: string; kind: string; ref: string; threshold: number },
  ctx: EvalContext,
): { current: number; detail: string } {
  switch (req.kind) {
    case "certification": {
      const c = ctx.certBySlug.get(req.ref);
      if (!c) return { current: 0, detail: "Certification not found" };
      return {
        current: c.certified ? 1 : 0,
        detail: c.certified ? "Certified" : `${c.passedGates}/${c.gates.length} gates passed`,
      };
    }
    case "skill-mastery": {
      const v = ctx.skillMastery.get(req.ref) ?? 0;
      return { current: v, detail: `${v.toFixed(0)}% vs ${req.threshold}% required` };
    }
    case "dimension": {
      const v = ctx.dimensionMastery[req.ref as Dimension] ?? 0;
      return { current: v, detail: `${v.toFixed(0)}% vs ${req.threshold}% required` };
    }
    case "labs": {
      const done = ctx.labPasses.has(req.ref);
      return { current: done ? 1 : 0, detail: done ? "Lab passed" : "Lab not yet passed" };
    }
    case "project": {
      const v = ctx.projectScores.get(req.ref) ?? 0;
      return { current: v, detail: v > 0 ? `Scored ${v}%` : "Not yet assessed" };
    }
    case "gate": {
      const done = ctx.resolved.get(req.ref) ?? false;
      return { current: done ? 1 : 0, detail: done ? "Passed" : "Not yet passed" };
    }
    case "count": {
      const v = ctx.counts[req.ref] ?? 0;
      return { current: v, detail: `${v} of ${req.threshold}` };
    }
    default:
      return { current: 0, detail: "Unknown requirement type" };
  }
}

/* --------------------------- data loaders --------------------------- */

async function loadSkillMastery(userId: number): Promise<Map<string, number>> {
  const rows = await db
    .select({
      slug: s.skills.slug,
      dimension: s.masteryScores.dimension,
      score: s.masteryScores.score,
      samples: s.masteryScores.samples,
      lastEvidenceAt: s.masteryScores.lastEvidenceAt,
    })
    .from(s.masteryScores)
    .innerJoin(s.skills, eq(s.skills.id, s.masteryScores.skillId))
    .where(eq(s.masteryScores.userId, userId));

  const byslug = new Map<string, Partial<Record<Dimension, number>>>();
  for (const r of rows) {
    if (!r.samples) continue;
    const cur = byslug.get(r.slug) ?? {};
    cur[r.dimension] = decayed(r.score, r.lastEvidenceAt);
    byslug.set(r.slug, cur);
  }

  const out = new Map<string, number>();
  for (const [slug, scores] of byslug) out.set(slug, compositeMastery(scores));
  return out;
}

async function loadDimensionMastery(userId: number): Promise<Partial<Record<Dimension, number>>> {
  const rows = await db
    .select({
      dimension: s.masteryScores.dimension,
      score: s.masteryScores.score,
      samples: s.masteryScores.samples,
      lastEvidenceAt: s.masteryScores.lastEvidenceAt,
    })
    .from(s.masteryScores)
    .where(eq(s.masteryScores.userId, userId));

  const acc: Partial<Record<Dimension, { sum: number; n: number }>> = {};
  for (const r of rows) {
    if (!r.samples) continue;
    const cur = acc[r.dimension] ?? { sum: 0, n: 0 };
    cur.sum += decayed(r.score, r.lastEvidenceAt);
    cur.n += 1;
    acc[r.dimension] = cur;
  }
  const out: Partial<Record<Dimension, number>> = {};
  for (const k of Object.keys(acc) as Dimension[]) {
    const a = acc[k]!;
    out[k] = Math.round((a.sum / a.n) * 10) / 10;
  }
  return out;
}

async function loadLabPasses(userId: number): Promise<Set<string>> {
  const rows = await db
    .select({ slug: s.labs.slug, status: s.labSubmissions.status })
    .from(s.labSubmissions)
    .innerJoin(s.labs, eq(s.labs.id, s.labSubmissions.labId))
    .where(and(eq(s.labSubmissions.userId, userId), inArray(s.labSubmissions.status, ["submitted", "passed"])));
  return new Set(rows.map((r) => r.slug));
}

/**
 * A project's score is derived from evidence coverage across its stages: a
 * capstone with evidence on every stage scores 100, half the stages scores 50.
 */
async function loadProjectScores(userId: number): Promise<Map<string, number>> {
  const projects = await db.select().from(s.projects);
  const evidence = await db
    .select({ projectId: s.projectEvidence.projectId, stage: s.projectEvidence.stage })
    .from(s.projectEvidence)
    .where(eq(s.projectEvidence.userId, userId));

  const out = new Map<string, number>();
  for (const p of projects) {
    const stages = p.stages ?? [];
    const mine = evidence.filter((e) => e.projectId === p.id);
    if (stages.length === 0) {
      out.set(p.slug, mine.length > 0 ? 100 : 0);
      continue;
    }
    const covered = new Set(mine.map((e) => e.stage).filter(Boolean));
    out.set(p.slug, Math.round((covered.size / stages.length) * 100));
  }
  return out;
}

async function loadCounts(userId: number, certs: CertificationStatus[]): Promise<Record<string, number>> {
  const [interviews] = await db
    .select({ n: count() })
    .from(s.marketInterviews)
    .where(eq(s.marketInterviews.userId, userId));

  const [firstPaying] = await db
    .select({ n: count() })
    .from(s.clientProjects)
    .where(and(eq(s.clientProjects.userId, userId), eq(s.clientProjects.isFirstPayingClient, true)));

  return {
    "market-interviews": interviews?.n ?? 0,
    "client-projects:first-paying": firstPaying?.n ?? 0,
    certifications: certs.filter((c) => c.certified).length,
  };
}

/* ------------------------------------------------------------------ */

/** Is the optional Term 4 unlocked? Requires core graduation plus milestones. */
export async function isTerm4Unlocked(userId: number): Promise<{
  unlocked: boolean;
  triggers: { label: string; met: boolean; detail: string }[];
}> {
  const gateStatuses = await getGateStatuses(userId);
  const mastery = gateStatuses.find((g) => g.slug === "ascend-business-mastery");

  const clients = await db.select().from(s.clientProjects).where(eq(s.clientProjects.userId, userId));
  const active = clients.filter((c) => c.stage !== "offboarded");
  const mrr = active.reduce((a, c) => a + c.monthly, 0);

  const triggers = [
    {
      label: "ASCEND BUSINESS MASTERY achieved (Terms 1-3)",
      met: mastery?.passed ?? false,
      detail: mastery ? `${mastery.metCount}/${mastery.totalCount} requirements met` : "Not evaluated",
    },
    { label: "At least 10 active clients", met: active.length >= 10, detail: `${active.length} active` },
    { label: "MRR at or above $8,000", met: mrr >= 8000, detail: `$${mrr.toLocaleString()} MRR` },
  ];

  return { unlocked: triggers.every((t) => t.met), triggers };
}
