import { and, asc, count, desc, eq, gte, inArray, isNotNull, lte, sql } from "drizzle-orm";

import { db } from "@/db";
import * as s from "@/db/schema";
import type { Dimension } from "@/db/schema";
import { DIMENSIONS, bandFor, compositeMastery, decayed } from "./mastery";

/* ------------------------------------------------------------------ */
/* Curriculum                                                          */
/* ------------------------------------------------------------------ */

export async function getTerms() {
  return db.select().from(s.terms).orderBy(asc(s.terms.orderIndex));
}

export async function getTermBySlug(slug: string) {
  const rows = await db.select().from(s.terms).where(eq(s.terms.slug, slug)).limit(1);
  return rows[0] ?? null;
}

export async function getModulesForTerm(termId: number) {
  return db.select().from(s.modules).where(eq(s.modules.termId, termId)).orderBy(asc(s.modules.orderIndex));
}

export async function getModuleBySlug(slug: string) {
  const rows = await db.select().from(s.modules).where(eq(s.modules.slug, slug)).limit(1);
  return rows[0] ?? null;
}

export async function getLessonsForModule(moduleId: number) {
  return db.select().from(s.lessons).where(eq(s.lessons.moduleId, moduleId)).orderBy(asc(s.lessons.orderIndex));
}

export async function getLessonBySlug(slug: string) {
  const rows = await db.select().from(s.lessons).where(eq(s.lessons.slug, slug)).limit(1);
  return rows[0] ?? null;
}

/** Full ordered lesson list across the curriculum, with module/term context. */
export async function getLessonSpine() {
  return db
    .select({
      lessonId: s.lessons.id,
      lessonSlug: s.lessons.slug,
      lessonTitle: s.lessons.title,
      lessonMinutes: s.lessons.estimatedMinutes,
      moduleId: s.modules.id,
      moduleSlug: s.modules.slug,
      moduleTitle: s.modules.title,
      moduleNumber: s.modules.number,
      termId: s.terms.id,
      termSlug: s.terms.slug,
      termTitle: s.terms.title,
      termNumber: s.terms.number,
      termOptional: s.terms.isOptional,
      termOrder: s.terms.orderIndex,
      moduleOrder: s.modules.orderIndex,
      lessonOrder: s.lessons.orderIndex,
    })
    .from(s.lessons)
    .innerJoin(s.modules, eq(s.modules.id, s.lessons.moduleId))
    .innerJoin(s.terms, eq(s.terms.id, s.modules.termId))
    .orderBy(asc(s.terms.orderIndex), asc(s.modules.orderIndex), asc(s.lessons.orderIndex));
}

export type SpineEntry = Awaited<ReturnType<typeof getLessonSpine>>[number];

/* ------------------------------------------------------------------ */
/* Progress                                                            */
/* ------------------------------------------------------------------ */

export async function getLessonProgressMap(userId: number) {
  const rows = await db.select().from(s.lessonProgress).where(eq(s.lessonProgress.userId, userId));
  return new Map(rows.map((r) => [r.lessonId, r]));
}

export type ProgressCounts = { total: number; read: number; practised: number; started: number };

export function countProgress(
  lessonIds: number[],
  progress: Map<number, typeof s.lessonProgress.$inferSelect>,
): ProgressCounts {
  let read = 0;
  let practised = 0;
  let started = 0;
  for (const id of lessonIds) {
    const p = progress.get(id);
    if (!p || p.status === "not-started") continue;
    started++;
    if (p.status === "read" || p.status === "practised") read++;
    if (p.status === "practised") practised++;
  }
  return { total: lessonIds.length, read, practised, started };
}

/**
 * Completion percentage. Reading a lesson is worth 60%; practising it — the
 * exercise done and evidenced — is worth the remaining 40%. This is deliberate:
 * the platform must never let "I have read this" look like completion.
 */
export function completionPct(c: ProgressCounts): number {
  if (c.total === 0) return 0;
  return Math.round(((c.read * 0.6 + c.practised * 0.4) / c.total) * 100);
}

/* ------------------------------------------------------------------ */
/* Mastery                                                             */
/* ------------------------------------------------------------------ */

export async function getMasteryByDimension(userId: number): Promise<Partial<Record<Dimension, number>>> {
  const rows = await db
    .select({
      dimension: s.masteryScores.dimension,
      score: s.masteryScores.score,
      samples: s.masteryScores.samples,
      lastEvidenceAt: s.masteryScores.lastEvidenceAt,
    })
    .from(s.masteryScores)
    .where(and(eq(s.masteryScores.userId, userId), isNotNull(s.masteryScores.topicId)));

  const acc: Partial<Record<Dimension, { sum: number; n: number }>> = {};
  for (const r of rows) {
    if (r.samples === 0) continue;
    const v = decayed(r.score, r.lastEvidenceAt);
    const cur = acc[r.dimension] ?? { sum: 0, n: 0 };
    cur.sum += v;
    cur.n += 1;
    acc[r.dimension] = cur;
  }

  const out: Partial<Record<Dimension, number>> = {};
  for (const d of DIMENSIONS) {
    const a = acc[d];
    if (a && a.n > 0) out[d] = Math.round((a.sum / a.n) * 10) / 10;
  }
  return out;
}

export async function getSkillMastery(userId: number) {
  const rows = await db
    .select({
      skillId: s.skills.id,
      slug: s.skills.slug,
      title: s.skills.title,
      description: s.skills.description,
      category: s.skills.category,
      dimension: s.masteryScores.dimension,
      score: s.masteryScores.score,
      samples: s.masteryScores.samples,
      lastEvidenceAt: s.masteryScores.lastEvidenceAt,
    })
    .from(s.skills)
    .leftJoin(
      s.masteryScores,
      and(eq(s.masteryScores.skillId, s.skills.id), eq(s.masteryScores.userId, userId)),
    )
    .orderBy(asc(s.skills.category), asc(s.skills.title));

  const map = new Map<
    string,
    {
      skillId: number;
      slug: string;
      title: string;
      description: string;
      category: string;
      scores: Partial<Record<Dimension, number>>;
      samples: number;
      composite: number;
    }
  >();

  for (const r of rows) {
    const entry = map.get(r.slug) ?? {
      skillId: r.skillId,
      slug: r.slug,
      title: r.title,
      description: r.description,
      category: r.category,
      scores: {},
      samples: 0,
      composite: 0,
    };
    if (r.dimension && r.samples && r.samples > 0 && r.score != null) {
      entry.scores[r.dimension] = decayed(r.score, r.lastEvidenceAt);
      entry.samples += r.samples;
    }
    map.set(r.slug, entry);
  }

  for (const entry of map.values()) {
    entry.composite = compositeMastery(entry.scores);
  }
  return [...map.values()];
}

export async function getTopicMastery(userId: number) {
  return db
    .select({
      topicId: s.topics.id,
      slug: s.topics.slug,
      title: s.topics.title,
      description: s.topics.description,
      dimension: s.masteryScores.dimension,
      score: s.masteryScores.score,
      samples: s.masteryScores.samples,
      lastEvidenceAt: s.masteryScores.lastEvidenceAt,
    })
    .from(s.topics)
    .leftJoin(
      s.masteryScores,
      and(eq(s.masteryScores.topicId, s.topics.id), eq(s.masteryScores.userId, userId)),
    );
}

export type WeakTopic = {
  topicId: number;
  slug: string;
  title: string;
  score: number;
  samples: number;
  dimension: Dimension;
  band: ReturnType<typeof bandFor>;
};

/** Topics with evidence, ordered weakest first. */
export async function getWeakTopics(userId: number, limit = 8): Promise<WeakTopic[]> {
  const rows = await db
    .select({
      topicId: s.topics.id,
      slug: s.topics.slug,
      title: s.topics.title,
      dimension: s.masteryScores.dimension,
      score: s.masteryScores.score,
      samples: s.masteryScores.samples,
      lastEvidenceAt: s.masteryScores.lastEvidenceAt,
    })
    .from(s.masteryScores)
    .innerJoin(s.topics, eq(s.topics.id, s.masteryScores.topicId))
    .where(and(eq(s.masteryScores.userId, userId), gte(s.masteryScores.samples, 1)));

  const byTopic = new Map<number, WeakTopic>();
  for (const r of rows) {
    const score = decayed(r.score, r.lastEvidenceAt);
    const existing = byTopic.get(r.topicId);
    if (!existing || score < existing.score) {
      byTopic.set(r.topicId, {
        topicId: r.topicId,
        slug: r.slug,
        title: r.title,
        score,
        samples: r.samples,
        dimension: r.dimension,
        band: bandFor(score, r.samples),
      });
    }
  }

  return [...byTopic.values()].sort((a, b) => a.score - b.score).slice(0, limit);
}

/* ------------------------------------------------------------------ */
/* Revision                                                            */
/* ------------------------------------------------------------------ */

export async function getDueCount(userId: number): Promise<number> {
  const now = Math.floor(Date.now() / 1000);
  const rows = await db
    .select({ n: count() })
    .from(s.reviewSchedule)
    .where(
      and(
        eq(s.reviewSchedule.userId, userId),
        lte(s.reviewSchedule.dueAt, now),
        eq(s.reviewSchedule.suspended, false),
      ),
    );
  return rows[0]?.n ?? 0;
}

export type DueCard = {
  scheduleId: number;
  cardType: string;
  cardId: number;
  stage: number;
  ease: number;
  reps: number;
  lapses: number;
  front: string;
  back: string;
  hint: string;
  topicTitle: string | null;
  lessonSlug: string | null;
};

export async function getDueCards(userId: number, limit = 25): Promise<DueCard[]> {
  const now = Math.floor(Date.now() / 1000);
  const due = await db
    .select()
    .from(s.reviewSchedule)
    .where(
      and(
        eq(s.reviewSchedule.userId, userId),
        lte(s.reviewSchedule.dueAt, now),
        eq(s.reviewSchedule.suspended, false),
        eq(s.reviewSchedule.cardType, "flashcard"),
      ),
    )
    .orderBy(asc(s.reviewSchedule.dueAt))
    .limit(limit);

  if (due.length === 0) return [];

  const cardIds = due.map((d) => d.cardId);
  const cards = await db
    .select({
      id: s.flashcards.id,
      front: s.flashcards.front,
      back: s.flashcards.back,
      hint: s.flashcards.hint,
      topicTitle: s.topics.title,
      lessonSlug: s.lessons.slug,
    })
    .from(s.flashcards)
    .leftJoin(s.topics, eq(s.topics.id, s.flashcards.topicId))
    .leftJoin(s.lessons, eq(s.lessons.id, s.flashcards.lessonId))
    .where(inArray(s.flashcards.id, cardIds));

  const byId = new Map(cards.map((c) => [c.id, c]));
  return due
    .map((d) => {
      const c = byId.get(d.cardId);
      if (!c) return null;
      return {
        scheduleId: d.id,
        cardType: d.cardType,
        cardId: d.cardId,
        stage: d.stage,
        ease: d.ease,
        reps: d.reps,
        lapses: d.lapses,
        front: c.front,
        back: c.back,
        hint: c.hint,
        topicTitle: c.topicTitle,
        lessonSlug: c.lessonSlug,
      };
    })
    .filter((x): x is DueCard => x !== null);
}

/** Upcoming review load, for the revision dashboard. */
export async function getReviewForecast(userId: number, days = 14) {
  const now = Math.floor(Date.now() / 1000);
  const rows = await db
    .select({ dueAt: s.reviewSchedule.dueAt })
    .from(s.reviewSchedule)
    .where(and(eq(s.reviewSchedule.userId, userId), eq(s.reviewSchedule.suspended, false)));

  const buckets = Array.from({ length: days }, (_, i) => ({ day: i, count: 0 }));
  let overdue = 0;
  for (const r of rows) {
    const diff = Math.floor((r.dueAt - now) / 86400);
    if (diff < 0) overdue++;
    else if (diff < days) buckets[diff].count++;
  }
  return { buckets, overdue };
}

/* ------------------------------------------------------------------ */
/* Study activity                                                      */
/* ------------------------------------------------------------------ */

export async function getStudyStats(userId: number) {
  const rows = await db
    .select({ startedAt: s.studySessions.startedAt, seconds: s.studySessions.seconds })
    .from(s.studySessions)
    .where(eq(s.studySessions.userId, userId))
    .orderBy(desc(s.studySessions.startedAt));

  const totalSeconds = rows.reduce((a, r) => a + r.seconds, 0);

  // Streak: consecutive days with any recorded study, counting back from today
  // (or yesterday, so a streak survives until the end of the following day).
  const days = new Set(rows.map((r) => dayKey(r.startedAt)));
  const today = dayKey(Math.floor(Date.now() / 1000));
  const yesterday = dayKey(Math.floor(Date.now() / 1000) - 86400);

  let streak = 0;
  if (days.has(today) || days.has(yesterday)) {
    let cursor = days.has(today) ? Math.floor(Date.now() / 1000) : Math.floor(Date.now() / 1000) - 86400;
    while (days.has(dayKey(cursor))) {
      streak++;
      cursor -= 86400;
    }
  }

  const weekAgo = Math.floor(Date.now() / 1000) - 7 * 86400;
  const secondsThisWeek = rows.filter((r) => r.startedAt >= weekAgo).reduce((a, r) => a + r.seconds, 0);
  const secondsToday = rows.filter((r) => dayKey(r.startedAt) === today).reduce((a, r) => a + r.seconds, 0);

  return {
    totalHours: Math.round((totalSeconds / 3600) * 10) / 10,
    hoursThisWeek: Math.round((secondsThisWeek / 3600) * 10) / 10,
    minutesToday: Math.round(secondsToday / 60),
    streak,
    sessionCount: rows.length,
  };
}

function dayKey(unixSeconds: number) {
  const d = new Date(unixSeconds * 1000);
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

/* ------------------------------------------------------------------ */
/* Business development                                                */
/* ------------------------------------------------------------------ */

export async function getBusinessSnapshot(userId: number) {
  const [interviews] = await db
    .select({ n: count() })
    .from(s.marketInterviews)
    .where(eq(s.marketInterviews.userId, userId));

  const [salesCount] = await db
    .select({ n: count() })
    .from(s.salesActivities)
    .where(eq(s.salesActivities.userId, userId));

  const clients = await db.select().from(s.clientProjects).where(eq(s.clientProjects.userId, userId));
  const [portfolio] = await db
    .select({ n: count() })
    .from(s.portfolioItems)
    .where(eq(s.portfolioItems.userId, userId));

  const mrr = clients
    .filter((c) => ["launched", "supporting"].includes(c.stage))
    .reduce((a, c) => a + c.monthly, 0);

  const activeClients = clients.filter((c) => c.stage !== "offboarded").length;
  const largest = clients.reduce((a, c) => Math.max(a, c.monthly), 0);
  const concentration = mrr > 0 ? largest / mrr : 0;

  return {
    interviews: interviews?.n ?? 0,
    salesActivities: salesCount?.n ?? 0,
    clients: activeClients,
    hasFirstPayingClient: clients.some((c) => c.isFirstPayingClient),
    mrr,
    concentration,
    portfolioItems: portfolio?.n ?? 0,
  };
}

/* ------------------------------------------------------------------ */
/* Config + packages                                                   */
/* ------------------------------------------------------------------ */

export async function getConfig(): Promise<Record<string, number>> {
  const rows = await db.select().from(s.appConfig);
  const out: Record<string, number> = {};
  for (const r of rows) {
    const v = r.value;
    if (typeof v === "number") out[r.key] = v;
    else if (typeof v === "string" && Number.isFinite(Number(v))) out[r.key] = Number(v);
  }
  return out;
}

export async function getConfigRows() {
  return db.select().from(s.appConfig).orderBy(asc(s.appConfig.group), asc(s.appConfig.key));
}

export async function getPackages() {
  return db.select().from(s.pricingPackages).orderBy(asc(s.pricingPackages.orderIndex));
}

/* ------------------------------------------------------------------ */
/* Software                                                            */
/* ------------------------------------------------------------------ */

export async function getTools() {
  return db.select().from(s.softwareTools).orderBy(asc(s.softwareTools.orderIndex));
}

export async function getToolBySlug(slug: string) {
  const rows = await db.select().from(s.softwareTools).where(eq(s.softwareTools.slug, slug)).limit(1);
  return rows[0] ?? null;
}

export async function getToolLessons(toolId: number) {
  return db
    .select({
      slug: s.lessons.slug,
      title: s.lessons.title,
      summary: s.lessons.summary,
      moduleTitle: s.modules.title,
      termSlug: s.terms.slug,
      moduleSlug: s.modules.slug,
    })
    .from(s.softwareLessons)
    .innerJoin(s.lessons, eq(s.lessons.id, s.softwareLessons.lessonId))
    .innerJoin(s.modules, eq(s.modules.id, s.lessons.moduleId))
    .innerJoin(s.terms, eq(s.terms.id, s.modules.termId))
    .where(eq(s.softwareLessons.toolId, toolId));
}

export async function getToolLabs(toolSlug: string) {
  const labs = await db.select().from(s.labs);
  return labs.filter((l) => (l.toolSlugs ?? []).includes(toolSlug));
}

export async function getToolSkillMastery(userId: number, toolId: number) {
  const rows = await db
    .select({
      slug: s.skills.slug,
      title: s.skills.title,
      dimension: s.masteryScores.dimension,
      score: s.masteryScores.score,
      samples: s.masteryScores.samples,
      lastEvidenceAt: s.masteryScores.lastEvidenceAt,
    })
    .from(s.softwareSkills)
    .innerJoin(s.skills, eq(s.skills.id, s.softwareSkills.skillId))
    .leftJoin(
      s.masteryScores,
      and(eq(s.masteryScores.skillId, s.skills.id), eq(s.masteryScores.userId, userId)),
    )
    .where(eq(s.softwareSkills.toolId, toolId));

  const map = new Map<string, { title: string; scores: Partial<Record<Dimension, number>> }>();
  for (const r of rows) {
    const e = map.get(r.slug) ?? { title: r.title, scores: {} };
    if (r.dimension && r.samples && r.samples > 0 && r.score != null) {
      e.scores[r.dimension] = decayed(r.score, r.lastEvidenceAt);
    }
    map.set(r.slug, e);
  }
  const entries = [...map.values()];
  const composite =
    entries.length === 0
      ? 0
      : Math.round(
          (entries.reduce((a, e) => a + compositeMastery(e.scores), 0) / entries.length) * 10,
        ) / 10;
  return { skills: entries, composite };
}

/* ------------------------------------------------------------------ */
/* Labs, projects, portfolio                                           */
/* ------------------------------------------------------------------ */

export async function getLabs() {
  return db
    .select({
      lab: s.labs,
      moduleTitle: s.modules.title,
      moduleSlug: s.modules.slug,
      termSlug: s.terms.slug,
      termNumber: s.terms.number,
    })
    .from(s.labs)
    .leftJoin(s.modules, eq(s.modules.id, s.labs.moduleId))
    .leftJoin(s.terms, eq(s.terms.id, s.modules.termId))
    .orderBy(asc(s.labs.orderIndex));
}

export async function getLabBySlug(slug: string) {
  const rows = await db.select().from(s.labs).where(eq(s.labs.slug, slug)).limit(1);
  return rows[0] ?? null;
}

export async function getLabSubmissions(userId: number) {
  const rows = await db.select().from(s.labSubmissions).where(eq(s.labSubmissions.userId, userId));
  return new Map(rows.map((r) => [r.labId, r]));
}

export async function getProjects() {
  return db
    .select({ project: s.projects, termSlug: s.terms.slug, termNumber: s.terms.number })
    .from(s.projects)
    .leftJoin(s.terms, eq(s.terms.id, s.projects.termId))
    .orderBy(asc(s.projects.orderIndex));
}

export async function getProjectBySlug(slug: string) {
  const rows = await db.select().from(s.projects).where(eq(s.projects.slug, slug)).limit(1);
  return rows[0] ?? null;
}

export async function getProjectEvidence(userId: number, projectId: number) {
  return db
    .select()
    .from(s.projectEvidence)
    .where(and(eq(s.projectEvidence.userId, userId), eq(s.projectEvidence.projectId, projectId)))
    .orderBy(desc(s.projectEvidence.createdAt));
}

export async function getPortfolio(userId: number) {
  return db
    .select()
    .from(s.portfolioItems)
    .where(eq(s.portfolioItems.userId, userId))
    .orderBy(desc(s.portfolioItems.createdAt));
}

/* ------------------------------------------------------------------ */
/* Questions                                                           */
/* ------------------------------------------------------------------ */

export async function getKnowledgeCheck(lessonId: number) {
  return db
    .select()
    .from(s.questions)
    .where(and(eq(s.questions.lessonId, lessonId), eq(s.questions.isKnowledgeCheck, true)));
}

export async function getQuestionsForLesson(lessonId: number) {
  return db.select().from(s.questions).where(eq(s.questions.lessonId, lessonId));
}

export async function getQuestionsForModule(moduleId: number) {
  return db.select().from(s.questions).where(eq(s.questions.moduleId, moduleId));
}

export async function getQuestionsForTopics(topicIds: number[]) {
  if (topicIds.length === 0) return [];
  return db.select().from(s.questions).where(inArray(s.questions.topicId, topicIds));
}

export async function getQuestionsByIds(ids: number[]) {
  if (ids.length === 0) return [];
  return db.select().from(s.questions).where(inArray(s.questions.id, ids));
}

export async function getRecentAttempts(userId: number, limit = 10) {
  return db
    .select()
    .from(s.quizAttempts)
    .where(and(eq(s.quizAttempts.userId, userId), isNotNull(s.quizAttempts.completedAt)))
    .orderBy(desc(s.quizAttempts.startedAt))
    .limit(limit);
}

/** Questions previously answered incorrectly, for the revision dashboard. */
export async function getFailedQuestions(userId: number, limit = 20) {
  return db
    .select({
      questionId: s.questions.id,
      prompt: s.questions.prompt,
      type: s.questions.type,
      dimension: s.questions.dimension,
      lessonSlug: s.lessons.slug,
      lessonTitle: s.lessons.title,
      score: s.answers.score,
      answeredAt: s.answers.answeredAt,
    })
    .from(s.answers)
    .innerJoin(s.quizAttempts, eq(s.quizAttempts.id, s.answers.attemptId))
    .innerJoin(s.questions, eq(s.questions.id, s.answers.questionId))
    .leftJoin(s.lessons, eq(s.lessons.id, s.questions.lessonId))
    .where(and(eq(s.quizAttempts.userId, userId), lte(s.answers.score, 0.5)))
    .orderBy(desc(s.answers.answeredAt))
    .limit(limit);
}

/* ------------------------------------------------------------------ */
/* Simulator                                                           */
/* ------------------------------------------------------------------ */

export async function getScenarios() {
  return db.select().from(s.simulatorScenarios).orderBy(asc(s.simulatorScenarios.orderIndex));
}

export async function getScenarioBySlug(slug: string) {
  const rows = await db.select().from(s.simulatorScenarios).where(eq(s.simulatorScenarios.slug, slug)).limit(1);
  return rows[0] ?? null;
}

export async function getScenarioAttempts(userId: number) {
  return db
    .select()
    .from(s.simulatorAttempts)
    .where(eq(s.simulatorAttempts.userId, userId))
    .orderBy(desc(s.simulatorAttempts.createdAt));
}

/* ------------------------------------------------------------------ */
/* Knowledge graph                                                     */
/* ------------------------------------------------------------------ */

export async function getSkillGraph() {
  const nodes = await db.select().from(s.skills).orderBy(asc(s.skills.category), asc(s.skills.title));
  const edges = await db
    .select({
      from: s.skillEdges.fromSkillId,
      to: s.skillEdges.toSkillId,
      label: s.skillEdges.label,
      weight: s.skillEdges.weight,
    })
    .from(s.skillEdges);
  return { nodes, edges };
}

/* ------------------------------------------------------------------ */
/* Stack review                                                        */
/* ------------------------------------------------------------------ */

export async function getStackReviews(userId: number) {
  return db
    .select({ review: s.stackReviews, toolName: s.softwareTools.name, toolSlug: s.softwareTools.slug })
    .from(s.stackReviews)
    .innerJoin(s.softwareTools, eq(s.softwareTools.id, s.stackReviews.toolId))
    .where(eq(s.stackReviews.userId, userId))
    .orderBy(desc(s.stackReviews.reviewedAt));
}

/* ------------------------------------------------------------------ */
/* Weekly review                                                       */
/* ------------------------------------------------------------------ */

export function weekStartUnix(d = new Date()): number {
  const copy = new Date(d);
  const day = (copy.getDay() + 6) % 7; // Monday = 0
  copy.setDate(copy.getDate() - day);
  copy.setHours(0, 0, 0, 0);
  return Math.floor(copy.getTime() / 1000);
}

export async function getWeeklyReviews(userId: number, limit = 8) {
  return db
    .select()
    .from(s.weeklyReviews)
    .where(eq(s.weeklyReviews.userId, userId))
    .orderBy(desc(s.weeklyReviews.weekStart))
    .limit(limit);
}

/** Assemble the statistics for a given week. */
export async function buildWeeklyStats(userId: number, weekStart: number) {
  const weekEnd = weekStart + 7 * 86400;

  const sessions = await db
    .select({ seconds: s.studySessions.seconds, kind: s.studySessions.kind })
    .from(s.studySessions)
    .where(
      and(
        eq(s.studySessions.userId, userId),
        gte(s.studySessions.startedAt, weekStart),
        lte(s.studySessions.startedAt, weekEnd),
      ),
    );

  const lessons = await db
    .select({ n: count() })
    .from(s.lessonProgress)
    .where(
      and(
        eq(s.lessonProgress.userId, userId),
        isNotNull(s.lessonProgress.completedAt),
        gte(s.lessonProgress.completedAt, weekStart),
        lte(s.lessonProgress.completedAt, weekEnd),
      ),
    );

  const attempts = await db
    .select({ score: s.quizAttempts.score, total: s.quizAttempts.total })
    .from(s.quizAttempts)
    .where(
      and(
        eq(s.quizAttempts.userId, userId),
        isNotNull(s.quizAttempts.completedAt),
        gte(s.quizAttempts.startedAt, weekStart),
        lte(s.quizAttempts.startedAt, weekEnd),
      ),
    );

  const labs = await db
    .select({ n: count() })
    .from(s.labSubmissions)
    .where(
      and(
        eq(s.labSubmissions.userId, userId),
        isNotNull(s.labSubmissions.submittedAt),
        gte(s.labSubmissions.submittedAt, weekStart),
        lte(s.labSubmissions.submittedAt, weekEnd),
      ),
    );

  const interviews = await db
    .select({ n: count() })
    .from(s.marketInterviews)
    .where(
      and(
        eq(s.marketInterviews.userId, userId),
        gte(s.marketInterviews.interviewedAt, weekStart),
        lte(s.marketInterviews.interviewedAt, weekEnd),
      ),
    );

  const sales = await db
    .select({ n: count() })
    .from(s.salesActivities)
    .where(
      and(
        eq(s.salesActivities.userId, userId),
        gte(s.salesActivities.occurredAt, weekStart),
        lte(s.salesActivities.occurredAt, weekEnd),
      ),
    );

  const reviews = await db
    .select({ n: count() })
    .from(s.reviewSchedule)
    .where(
      and(
        eq(s.reviewSchedule.userId, userId),
        isNotNull(s.reviewSchedule.lastReviewedAt),
        gte(s.reviewSchedule.lastReviewedAt, weekStart),
      ),
    );

  const avgScore =
    attempts.length === 0
      ? 0
      : Math.round(
          (attempts.reduce((a, x) => a + (x.total > 0 ? (x.score / x.total) * 100 : 0), 0) /
            attempts.length) *
            10,
        ) / 10;

  return {
    hours: Math.round((sessions.reduce((a, x) => a + x.seconds, 0) / 3600) * 10) / 10,
    lessonsCompleted: lessons[0]?.n ?? 0,
    assessments: attempts.length,
    averageScore: avgScore,
    labsSubmitted: labs[0]?.n ?? 0,
    marketInterviews: interviews[0]?.n ?? 0,
    salesActivities: sales[0]?.n ?? 0,
    cardsReviewed: reviews[0]?.n ?? 0,
  };
}

/* ------------------------------------------------------------------ */
/* Overall completion                                                  */
/* ------------------------------------------------------------------ */

export async function getOverallProgress(userId: number) {
  const spine = await getLessonSpine();
  const progress = await getLessonProgressMap(userId);

  const core = spine.filter((l) => !l.termOptional);
  const coreCounts = countProgress(core.map((l) => l.lessonId), progress);

  const byTerm = new Map<string, { term: SpineEntry; counts: ProgressCounts }>();
  for (const entry of spine) {
    const cur = byTerm.get(entry.termSlug);
    if (!cur) byTerm.set(entry.termSlug, { term: entry, counts: { total: 0, read: 0, practised: 0, started: 0 } });
  }
  for (const [slug, v] of byTerm) {
    const ids = spine.filter((l) => l.termSlug === slug).map((l) => l.lessonId);
    v.counts = countProgress(ids, progress);
  }

  return {
    spine,
    progress,
    corePct: completionPct(coreCounts),
    coreCounts,
    byTerm,
  };
}

/** The next lesson that has not been read, in curriculum order (core terms only). */
export async function getNextLesson(userId: number) {
  const spine = await getLessonSpine();
  const progress = await getLessonProgressMap(userId);
  const candidate = spine.find((l) => {
    if (l.termOptional) return false;
    const p = progress.get(l.lessonId);
    return !p || (p.status !== "read" && p.status !== "practised");
  });
  return candidate ?? null;
}

export { sql };
