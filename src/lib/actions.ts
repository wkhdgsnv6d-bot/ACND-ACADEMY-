"use server";

import { revalidatePath } from "next/cache";
import { and, eq, inArray } from "drizzle-orm";

import { db } from "@/db";
import * as s from "@/db/schema";
import type { Dimension } from "@/db/schema";
import { requireUser } from "./auth";
import { attemptPercentage, gradeQuestion, isFreeText } from "./grading";
import { recordLessonMastery, recordModuleMastery, recordSkillMastery, recordTopicMastery } from "./mastery-store";
import { initialState, scheduleNext, type Grade } from "./srs";
import { buildWeeklyStats, weekStartUnix } from "./queries";

const now = () => Math.floor(Date.now() / 1000);

/* ------------------------------------------------------------------ */
/* Study sessions                                                      */
/* ------------------------------------------------------------------ */

export async function logStudy(kind: string, seconds: number, refType?: string, refId?: number) {
  const user = await requireUser();
  if (seconds < 5) return; // ignore accidental pings
  await db.insert(s.studySessions).values({
    userId: user.id,
    kind,
    seconds: Math.min(seconds, 4 * 3600),
    refType: refType ?? null,
    refId: refId ?? null,
    startedAt: now() - seconds,
    endedAt: now(),
  });
}

/* ------------------------------------------------------------------ */
/* Lesson progress                                                     */
/* ------------------------------------------------------------------ */

async function upsertLessonProgress(
  userId: number,
  lessonId: number,
  patch: Partial<typeof s.lessonProgress.$inferInsert>,
) {
  const existing = await db
    .select()
    .from(s.lessonProgress)
    .where(and(eq(s.lessonProgress.userId, userId), eq(s.lessonProgress.lessonId, lessonId)))
    .limit(1);

  if (existing[0]) {
    await db.update(s.lessonProgress).set(patch).where(eq(s.lessonProgress.id, existing[0].id));
  } else {
    await db.insert(s.lessonProgress).values({ userId, lessonId, startedAt: now(), ...patch });
  }
}

export async function markLessonRead(lessonId: number, seconds: number) {
  const user = await requireUser();

  // Status only ever moves forward. Practising a lesson and then clicking
  // "mark as read" must not downgrade it back to read.
  const existing = await db
    .select({ status: s.lessonProgress.status, secondsSpent: s.lessonProgress.secondsSpent })
    .from(s.lessonProgress)
    .where(and(eq(s.lessonProgress.userId, user.id), eq(s.lessonProgress.lessonId, lessonId)))
    .limit(1);

  const alreadyPractised = existing[0]?.status === "practised";
  const previousSeconds = existing[0]?.secondsSpent ?? 0;

  await upsertLessonProgress(user.id, lessonId, {
    status: alreadyPractised ? "practised" : "read",
    completedAt: now(),
    secondsSpent: previousSeconds + Math.max(0, Math.min(seconds, 4 * 3600)),
  });
  await logStudy("lesson", seconds, "lesson", lessonId);
  await scheduleLessonCards(user.id, lessonId);
  revalidatePath("/dashboard");
  revalidatePath("/learn", "layout");
}

/**
 * The other 40%: the practical exercise was done and evidence recorded.
 * This is the only path that raises practical mastery from a lesson.
 */
export async function markLessonPractised(lessonId: number, evidence: string) {
  const user = await requireUser();
  if (evidence.trim().length < 30) {
    return { ok: false, error: "Describe what you actually did — at least a couple of sentences." };
  }
  // Practising implies the lesson was read, so backfill completedAt if it is unset.
  const existing = await db
    .select({ completedAt: s.lessonProgress.completedAt })
    .from(s.lessonProgress)
    .where(and(eq(s.lessonProgress.userId, user.id), eq(s.lessonProgress.lessonId, lessonId)))
    .limit(1);

  await upsertLessonProgress(user.id, lessonId, {
    status: "practised",
    practisedAt: now(),
    completedAt: existing[0]?.completedAt ?? now(),
    notes: evidence.trim(),
  });
  await scheduleLessonCards(user.id, lessonId);
  await recordLessonMastery(user.id, lessonId, "practical", 80, 1);
  revalidatePath("/dashboard");
  revalidatePath("/learn", "layout");
  return { ok: true };
}

export async function saveLessonNotes(lessonId: number, notes: string) {
  const user = await requireUser();
  await upsertLessonProgress(user.id, lessonId, { notes: notes.slice(0, 20000) });
  return { ok: true };
}

/** Puts a lesson's flashcards into the spaced repetition queue, due today. */
async function scheduleLessonCards(userId: number, lessonId: number) {
  const cards = await db.select().from(s.flashcards).where(eq(s.flashcards.lessonId, lessonId));
  for (const card of cards) {
    const existing = await db
      .select()
      .from(s.reviewSchedule)
      .where(
        and(
          eq(s.reviewSchedule.userId, userId),
          eq(s.reviewSchedule.cardType, "flashcard"),
          eq(s.reviewSchedule.cardId, card.id),
        ),
      )
      .limit(1);
    if (existing.length > 0) continue;

    const init = initialState();
    await db.insert(s.reviewSchedule).values({
      userId,
      cardType: "flashcard",
      cardId: card.id,
      topicId: card.topicId,
      stage: init.stage,
      intervalDays: init.intervalDays,
      ease: init.ease,
      dueAt: init.dueAt,
    });
  }
}

/* ------------------------------------------------------------------ */
/* Spaced repetition                                                   */
/* ------------------------------------------------------------------ */

export async function reviewCard(scheduleId: number, grade: Grade) {
  const user = await requireUser();
  const rows = await db
    .select()
    .from(s.reviewSchedule)
    .where(and(eq(s.reviewSchedule.id, scheduleId), eq(s.reviewSchedule.userId, user.id)))
    .limit(1);
  const card = rows[0];
  if (!card) return { ok: false as const };

  const next = scheduleNext(
    { stage: card.stage, ease: card.ease, reps: card.reps, lapses: card.lapses },
    grade,
  );

  await db
    .update(s.reviewSchedule)
    .set({
      stage: next.stage,
      ease: next.ease,
      reps: next.reps,
      lapses: next.lapses,
      intervalDays: next.intervalDays,
      dueAt: next.dueAt,
      lastGrade: next.lastGrade,
      lastReviewedAt: now(),
    })
    .where(eq(s.reviewSchedule.id, scheduleId));

  // A recall grade is weak knowledge evidence — enough to move mastery, not enough to dominate it.
  if (card.topicId) {
    const observed = grade === "again" ? 25 : grade === "hard" ? 60 : grade === "good" ? 85 : 95;
    await recordTopicMastery(user.id, card.topicId, "knowledge", observed, 0.4);
  }

  revalidatePath("/revision");
  return { ok: true as const, intervalDays: next.intervalDays };
}

export async function suspendCard(scheduleId: number) {
  const user = await requireUser();
  await db
    .update(s.reviewSchedule)
    .set({ suspended: true })
    .where(and(eq(s.reviewSchedule.id, scheduleId), eq(s.reviewSchedule.userId, user.id)));
  revalidatePath("/revision");
}

/* ------------------------------------------------------------------ */
/* Quizzes                                                             */
/* ------------------------------------------------------------------ */

export type SubmittedAnswer = { questionId: number; response: unknown; selfScore?: number };

export async function submitQuiz(input: {
  scope: string;
  scopeId?: number;
  scopeLabel: string;
  mode: "practice" | "exam";
  answers: SubmittedAnswer[];
  seconds: number;
}) {
  const user = await requireUser();
  const questionIds = input.answers.map((a) => a.questionId);
  if (questionIds.length === 0) return { ok: false as const, error: "No answers submitted." };

  const questions = await db.select().from(s.questions).where(inArray(s.questions.id, questionIds));
  const byId = new Map(questions.map((q) => [q.id, q]));

  const attempt = await db
    .insert(s.quizAttempts)
    .values({
      userId: user.id,
      scope: input.scope,
      scopeId: input.scopeId ?? null,
      scopeLabel: input.scopeLabel,
      mode: input.mode,
      questionIds,
      startedAt: now() - Math.max(0, input.seconds),
    })
    .returning({ id: s.quizAttempts.id });

  const attemptId = attempt[0].id;
  const graded: { score: number; maxScore: number }[] = [];
  const results: {
    questionId: number;
    score: number;
    isCorrect: boolean | null;
    feedback: string;
    hits?: string[];
    misses?: string[];
    needsReview: boolean;
    explanation: string;
  }[] = [];

  for (const answer of input.answers) {
    const q = byId.get(answer.questionId);
    if (!q) continue;

    let result = gradeQuestion(
      {
        id: q.id,
        type: q.type,
        dimension: q.dimension,
        options: q.options ?? null,
        correct: q.correct,
        tolerance: q.tolerance,
        rubric: q.rubric ?? null,
        explanation: q.explanation,
      },
      answer.response,
    );

    // For free-text, a learner-supplied self score overrides the heuristic —
    // they can see the rubric, and honest self-assessment beats keyword overlap.
    if (isFreeText(q.type) && typeof answer.selfScore === "number") {
      result = { ...result, score: Math.max(0, Math.min(1, answer.selfScore)), needsReview: false };
    }

    await db.insert(s.answers).values({
      attemptId,
      questionId: q.id,
      response: answer.response,
      isCorrect: result.isCorrect,
      score: result.score,
      maxScore: result.maxScore,
      feedback: result.feedback,
      gradedBy: isFreeText(q.type) && answer.selfScore != null ? "self" : "auto",
    });

    graded.push({ score: result.score, maxScore: result.maxScore });
    results.push({
      questionId: q.id,
      score: result.score,
      isCorrect: result.isCorrect,
      feedback: result.feedback,
      hits: result.hits,
      misses: result.misses,
      needsReview: result.needsReview,
      explanation: q.explanation,
    });

    // Mastery: exam-mode evidence counts double.
    const weight = input.mode === "exam" ? 2 : 1;
    if (q.topicId) {
      await recordTopicMastery(user.id, q.topicId, q.dimension, result.score * 100, weight);
    } else if (q.lessonId) {
      await recordLessonMastery(user.id, q.lessonId, q.dimension, result.score * 100, weight);
    }
  }

  const pct = attemptPercentage(graded);
  await db
    .update(s.quizAttempts)
    .set({
      score: graded.reduce((a, x) => a + x.score, 0),
      total: graded.reduce((a, x) => a + x.maxScore, 0),
      completedAt: now(),
    })
    .where(eq(s.quizAttempts.id, attemptId));

  await logStudy("quiz", input.seconds, "attempt", attemptId);

  revalidatePath("/dashboard");
  revalidatePath("/revision");
  return { ok: true as const, attemptId, percentage: pct, results };
}

/** Records the in-lesson knowledge check result. */
export async function recordKnowledgeCheck(lessonId: number, score: number) {
  const user = await requireUser();
  await upsertLessonProgress(user.id, lessonId, { knowledgeCheckScore: score });
  await recordLessonMastery(user.id, lessonId, "knowledge", score, 1);
  revalidatePath("/dashboard");
}

/* ------------------------------------------------------------------ */
/* Labs                                                                */
/* ------------------------------------------------------------------ */

export async function saveLabSubmission(input: {
  labId: number;
  status: "in-progress" | "submitted";
  evidence: { type: string; label: string; value: string }[];
  reflection: string;
  whatBroke: string;
  howIFixedIt: string;
  selfScore: number;
}) {
  const user = await requireUser();
  const lab = (await db.select().from(s.labs).where(eq(s.labs.id, input.labId)).limit(1))[0];
  if (!lab) return { ok: false as const, error: "Lab not found." };

  const filled = input.evidence.filter((e) => e.value.trim().length > 0);
  if (input.status === "submitted") {
    if (filled.length === 0) {
      return { ok: false as const, error: "Submit at least one piece of evidence — a URL, a repo, or notes." };
    }
    if (input.reflection.trim().length < 40) {
      return { ok: false as const, error: "The reflection needs real substance — what did you learn doing this?" };
    }
  }

  const existing = await db
    .select()
    .from(s.labSubmissions)
    .where(and(eq(s.labSubmissions.userId, user.id), eq(s.labSubmissions.labId, input.labId)))
    .limit(1);

  const values = {
    status: input.status,
    evidence: filled,
    reflection: input.reflection.trim(),
    whatBroke: input.whatBroke.trim(),
    howIFixedIt: input.howIFixedIt.trim(),
    selfScore: input.selfScore,
    submittedAt: input.status === "submitted" ? now() : existing[0]?.submittedAt ?? null,
    updatedAt: now(),
  };

  if (existing[0]) {
    await db.update(s.labSubmissions).set(values).where(eq(s.labSubmissions.id, existing[0].id));
  } else {
    await db.insert(s.labSubmissions).values({ userId: user.id, labId: input.labId, ...values });
  }

  if (input.status === "submitted") {
    // A break-fix lab is troubleshooting evidence; a build lab is practical evidence.
    const dimension: Dimension = lab.dimension;
    const observed = Math.max(60, Math.min(100, input.selfScore));
    if (lab.moduleId) await recordModuleMastery(user.id, lab.moduleId, dimension, observed, 2);
    await recordSkillMastery(user.id, lab.toolSlugs ?? [], dimension, observed, 1);

    // Auto-add to the portfolio so evidence accumulates without extra work.
    const already = await db
      .select({ id: s.portfolioItems.id })
      .from(s.portfolioItems)
      .where(
        and(
          eq(s.portfolioItems.userId, user.id),
          eq(s.portfolioItems.sourceType, "lab"),
          eq(s.portfolioItems.sourceId, input.labId),
        ),
      )
      .limit(1);
    if (already.length === 0) {
      const url = filled.find((e) => e.type === "url" || e.type === "repo")?.value ?? null;
      await db.insert(s.portfolioItems).values({
        userId: user.id,
        title: lab.title,
        kind: lab.kind === "break-fix" ? "automation" : lab.kind === "audit" ? "audit" : "build",
        summary: lab.brief.slice(0, 400),
        body: input.reflection.trim(),
        url,
        sourceType: "lab",
        sourceId: input.labId,
        tags: lab.toolSlugs ?? [],
      });
    }
  }

  revalidatePath("/labs");
  revalidatePath("/portfolio");
  revalidatePath("/certifications");
  return { ok: true as const };
}

/* ------------------------------------------------------------------ */
/* Projects                                                            */
/* ------------------------------------------------------------------ */

export async function addProjectEvidence(input: {
  projectId: number;
  stage: string;
  kind: string;
  title: string;
  url: string;
  body: string;
}) {
  const user = await requireUser();
  if (!input.title.trim()) return { ok: false as const, error: "Give the evidence a title." };
  await db.insert(s.projectEvidence).values({
    userId: user.id,
    projectId: input.projectId,
    stage: input.stage,
    kind: input.kind,
    title: input.title.trim(),
    url: input.url.trim() || null,
    body: input.body.trim(),
  });
  revalidatePath("/projects");
  revalidatePath("/certifications");
  return { ok: true as const };
}

export async function deleteProjectEvidence(id: number) {
  const user = await requireUser();
  await db
    .delete(s.projectEvidence)
    .where(and(eq(s.projectEvidence.id, id), eq(s.projectEvidence.userId, user.id)));
  revalidatePath("/projects");
}

/* ------------------------------------------------------------------ */
/* Certifications                                                      */
/* ------------------------------------------------------------------ */

export async function recordCertificationGate(input: {
  certificationId: number;
  gate: "knowledge" | "build" | "failure" | "client-scenario";
  score: number;
  evidence: { label: string; value: string }[];
  notes: string;
}) {
  const user = await requireUser();
  const cert = (
    await db.select().from(s.certifications).where(eq(s.certifications.id, input.certificationId)).limit(1)
  )[0];
  if (!cert) return { ok: false as const, error: "Certification not found." };

  const gate = (cert.gates ?? []).find((g) => g.key === input.gate);
  const passMark = gate?.passMark ?? 80;
  const passed = input.score >= passMark;

  await db.insert(s.certificationAttempts).values({
    userId: user.id,
    certificationId: input.certificationId,
    gate: input.gate,
    status: passed ? "passed" : "failed",
    score: input.score,
    evidence: input.evidence.filter((e) => e.value.trim().length > 0),
    notes: input.notes.trim(),
  });

  if (passed) {
    const dimension: Dimension =
      input.gate === "knowledge"
        ? "knowledge"
        : input.gate === "build"
          ? "practical"
          : input.gate === "failure"
            ? "troubleshooting"
            : "sales";
    await recordSkillMastery(user.id, cert.skillSlugs ?? [], dimension, input.score, 2);
  }

  revalidatePath("/certifications");
  revalidatePath("/dashboard");
  return { ok: true as const, passed, passMark };
}

/* ------------------------------------------------------------------ */
/* Business development                                                */
/* ------------------------------------------------------------------ */

export async function addMarketInterview(form: FormData) {
  const user = await requireUser();
  const business = String(form.get("business") ?? "").trim();
  if (!business) return;

  await db.insert(s.marketInterviews).values({
    userId: user.id,
    business,
    industry: String(form.get("industry") ?? "").trim(),
    contactRole: String(form.get("contactRole") ?? "").trim(),
    problems: String(form.get("problems") ?? "").trim(),
    currentSystem: String(form.get("currentSystem") ?? "").trim(),
    bottlenecks: String(form.get("bottlenecks") ?? "").trim(),
    potentialSolution: String(form.get("potentialSolution") ?? "").trim(),
    objections: String(form.get("objections") ?? "").trim(),
    costOfProblem: String(form.get("costOfProblem") ?? "").trim(),
    willingnessToPay: String(form.get("willingnessToPay") ?? "none"),
    notes: String(form.get("notes") ?? "").trim(),
    tags: String(form.get("tags") ?? "")
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean),
  });

  await recordSkillMastery(user.id, ["market-research", "discovery"], "sales", 78, 1);
  revalidatePath("/progress");
  revalidatePath("/dashboard");
}

export async function deleteMarketInterview(id: number) {
  const user = await requireUser();
  await db
    .delete(s.marketInterviews)
    .where(and(eq(s.marketInterviews.id, id), eq(s.marketInterviews.userId, user.id)));
  revalidatePath("/progress");
}

export async function addSalesActivity(form: FormData) {
  const user = await requireUser();
  const prospect = String(form.get("prospect") ?? "").trim();
  if (!prospect) return;

  const nextStepAt = String(form.get("nextStepAt") ?? "").trim();
  await db.insert(s.salesActivities).values({
    userId: user.id,
    prospect,
    type: String(form.get("type") ?? "cold-email"),
    channel: String(form.get("channel") ?? "").trim(),
    outcome: String(form.get("outcome") ?? "pending"),
    stage: String(form.get("stage") ?? "prospect"),
    valueSetup: Number(form.get("valueSetup") ?? 0) || 0,
    valueMonthly: Number(form.get("valueMonthly") ?? 0) || 0,
    nextStep: String(form.get("nextStep") ?? "").trim(),
    nextStepAt: nextStepAt ? Math.floor(new Date(nextStepAt).getTime() / 1000) : null,
    notes: String(form.get("notes") ?? "").trim(),
  });

  await recordSkillMastery(user.id, ["prospecting"], "sales", 75, 0.6);
  revalidatePath("/progress");
  revalidatePath("/dashboard");
}

export async function deleteSalesActivity(id: number) {
  const user = await requireUser();
  await db
    .delete(s.salesActivities)
    .where(and(eq(s.salesActivities.id, id), eq(s.salesActivities.userId, user.id)));
  revalidatePath("/progress");
}

export async function addClientProject(form: FormData) {
  const user = await requireUser();
  const clientName = String(form.get("clientName") ?? "").trim();
  if (!clientName) return;

  await db.insert(s.clientProjects).values({
    userId: user.id,
    clientName,
    industry: String(form.get("industry") ?? "").trim(),
    services: String(form.get("services") ?? "")
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean),
    packageSlug: String(form.get("packageSlug") ?? "").trim(),
    stage: String(form.get("stage") ?? "scoped"),
    setupFee: Number(form.get("setupFee") ?? 0) || 0,
    monthly: Number(form.get("monthly") ?? 0) || 0,
    estimatedHours: Number(form.get("estimatedHours") ?? 0) || 0,
    actualHours: Number(form.get("actualHours") ?? 0) || 0,
    softwareCostMonthly: Number(form.get("softwareCostMonthly") ?? 0) || 0,
    isFirstPayingClient: form.get("isFirstPayingClient") === "on",
    startedAt: now(),
    notes: String(form.get("notes") ?? "").trim(),
  });

  revalidatePath("/progress");
  revalidatePath("/dashboard");
}

export async function updateClientProject(id: number, form: FormData) {
  const user = await requireUser();
  await db
    .update(s.clientProjects)
    .set({
      stage: String(form.get("stage") ?? "scoped"),
      actualHours: Number(form.get("actualHours") ?? 0) || 0,
      monthly: Number(form.get("monthly") ?? 0) || 0,
      notes: String(form.get("notes") ?? "").trim(),
    })
    .where(and(eq(s.clientProjects.id, id), eq(s.clientProjects.userId, user.id)));
  revalidatePath("/progress");
}

export async function deleteClientProject(id: number) {
  const user = await requireUser();
  await db
    .delete(s.clientProjects)
    .where(and(eq(s.clientProjects.id, id), eq(s.clientProjects.userId, user.id)));
  revalidatePath("/progress");
}

/* ------------------------------------------------------------------ */
/* Portfolio                                                           */
/* ------------------------------------------------------------------ */

export async function addPortfolioItem(form: FormData) {
  const user = await requireUser();
  const title = String(form.get("title") ?? "").trim();
  if (!title) return;

  await db.insert(s.portfolioItems).values({
    userId: user.id,
    title,
    kind: String(form.get("kind") ?? "build"),
    summary: String(form.get("summary") ?? "").trim(),
    body: String(form.get("body") ?? "").trim(),
    url: String(form.get("url") ?? "").trim() || null,
    repoUrl: String(form.get("repoUrl") ?? "").trim() || null,
    outcomeMetrics: String(form.get("outcomeMetrics") ?? "").trim(),
    tags: String(form.get("tags") ?? "")
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean),
  });
  revalidatePath("/portfolio");
}

export async function deletePortfolioItem(id: number) {
  const user = await requireUser();
  await db
    .delete(s.portfolioItems)
    .where(and(eq(s.portfolioItems.id, id), eq(s.portfolioItems.userId, user.id)));
  revalidatePath("/portfolio");
}

/* ------------------------------------------------------------------ */
/* Business simulator                                                  */
/* ------------------------------------------------------------------ */

export async function submitScenario(input: { scenarioId: number; decision: string; reasoning: string }) {
  const user = await requireUser();
  const scenario = (
    await db.select().from(s.simulatorScenarios).where(eq(s.simulatorScenarios.id, input.scenarioId)).limit(1)
  )[0];
  if (!scenario) return { ok: false as const, error: "Scenario not found." };

  if (input.decision.trim().length < 20 || input.reasoning.trim().length < 60) {
    return {
      ok: false as const,
      error: "The simulator scores reasoning, not decisions. Give both — and make the reasoning substantial.",
    };
  }

  const text = `${input.decision} ${input.reasoning}`.toLowerCase();
  const words = new Set(
    text
      .replace(/[^a-z0-9\s-]/g, " ")
      .split(/\s+/)
      .map((w) => w.replace(/(ing|ed|s)$/, ""))
      .filter((w) => w.length > 2),
  );

  const hits: string[] = [];
  const misses: string[] = [];
  let earned = 0;
  const total = (scenario.principles ?? []).reduce((a, p) => a + p.weight, 0) || 1;

  for (const p of scenario.principles ?? []) {
    const keys = p.principle
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, " ")
      .split(/\s+/)
      .map((w) => w.replace(/(ing|ed|s)$/, ""))
      .filter((w) => w.length > 3);
    const overlap = keys.filter((k) => words.has(k)).length;
    if (keys.length > 0 && overlap / keys.length >= 0.34) {
      hits.push(p.principle);
      earned += p.weight;
    } else {
      misses.push(p.principle);
    }
  }

  const trapsTriggered = (scenario.traps ?? []).filter((trap) => {
    const keys = trap
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, " ")
      .split(/\s+/)
      .map((w) => w.replace(/(ing|ed|s)$/, ""))
      .filter((w) => w.length > 4);
    if (keys.length === 0) return false;
    return keys.filter((k) => words.has(k)).length / keys.length >= 0.5;
  });

  // Scored on principles weighed, minus a penalty per trap — there is rarely
  // one objectively correct answer, so the score reflects trade-offs covered.
  const raw = (earned / total) * 100 - trapsTriggered.length * 8;
  const score = Math.max(0, Math.min(100, Math.round(raw)));

  await db.insert(s.simulatorAttempts).values({
    userId: user.id,
    scenarioId: input.scenarioId,
    decision: input.decision.trim(),
    reasoning: input.reasoning.trim(),
    score,
    principleHits: hits,
    principleMisses: misses,
    trapsTriggered,
    feedback: scenario.debrief,
  });

  await recordSkillMastery(
    user.id,
    scenario.category === "client" || scenario.category === "financial"
      ? ["communication", "scope-judgement"]
      : scenario.category === "security"
        ? ["incident-response", "security"]
        : ["incident-response", "communication"],
    scenario.dimension,
    score,
    1.5,
  );

  await logStudy("simulator", 300, "scenario", input.scenarioId);
  revalidatePath("/simulator");
  revalidatePath("/dashboard");

  return {
    ok: true as const,
    score,
    hits,
    misses,
    trapsTriggered,
    strongAnswerPoints: scenario.strongAnswerPoints ?? [],
    debrief: scenario.debrief,
    followUp: scenario.followUp,
  };
}

/* ------------------------------------------------------------------ */
/* Settings: packages, config, stack review                            */
/* ------------------------------------------------------------------ */

export async function updatePackage(id: number, form: FormData) {
  await requireUser();
  await db
    .update(s.pricingPackages)
    .set({
      setupFee: Number(form.get("setupFee") ?? 0) || 0,
      monthlyFee: Number(form.get("monthlyFee") ?? 0) || 0,
      deliveryHours: Number(form.get("deliveryHours") ?? 0) || 0,
      monthlySupportHours: Number(form.get("monthlySupportHours") ?? 0) || 0,
      softwareCostMonthly: Number(form.get("softwareCostMonthly") ?? 0) || 0,
      contractorCostPerHour: Number(form.get("contractorCostPerHour") ?? 0) || 0,
      positioning: String(form.get("positioning") ?? "").trim(),
    })
    .where(eq(s.pricingPackages.id, id));
  revalidatePath("/settings");
  revalidatePath("/learn", "layout");
}

export async function updateConfigValue(key: string, value: number) {
  await requireUser();
  await db.update(s.appConfig).set({ value, updatedAt: now() }).where(eq(s.appConfig.key, key));
  revalidatePath("/settings");
  revalidatePath("/learn", "layout");
}

export async function updateAllConfig(form: FormData) {
  await requireUser();
  const rows = await db.select().from(s.appConfig);
  for (const row of rows) {
    const raw = form.get(`cfg_${row.key}`);
    if (raw == null) continue;
    const num = Number(raw);
    if (!Number.isFinite(num)) continue;
    await db.update(s.appConfig).set({ value: num, updatedAt: now() }).where(eq(s.appConfig.key, row.key));
  }
  revalidatePath("/settings");
  revalidatePath("/learn", "layout");
}

export async function recordStackReview(form: FormData) {
  const user = await requireUser();
  const toolId = Number(form.get("toolId"));
  if (!Number.isFinite(toolId)) return;

  const config = await db.select().from(s.appConfig).where(eq(s.appConfig.key, "stack_review_months")).limit(1);
  const months = typeof config[0]?.value === "number" ? config[0].value : 4;

  await db.insert(s.stackReviews).values({
    userId: user.id,
    toolId,
    stillBest: String(form.get("stillBest") ?? "yes"),
    pricingChanged: String(form.get("pricingChanged") ?? "").trim(),
    functionalityChanged: String(form.get("functionalityChanged") ?? "").trim(),
    betterAlternative: String(form.get("betterAlternative") ?? "").trim(),
    reliabilityConcerns: String(form.get("reliabilityConcerns") ?? "").trim(),
    vendorDependencyRisk: String(form.get("vendorDependencyRisk") ?? "").trim(),
    decision: String(form.get("decision") ?? "keep"),
    notes: String(form.get("notes") ?? "").trim(),
    nextReviewAt: now() + months * 30 * 86400,
  });

  await recordSkillMastery(user.id, ["tool-evaluation"], "operations", 80, 1);
  revalidatePath("/software");
}

/* ------------------------------------------------------------------ */
/* Weekly review                                                       */
/* ------------------------------------------------------------------ */

export async function generateWeeklyReview() {
  const user = await requireUser();
  const weekStart = weekStartUnix();
  const stats = await buildWeeklyStats(user.id, weekStart);

  const strengths: string[] = [];
  const weaknesses: string[] = [];
  const priorities: string[] = [];

  if (stats.hours >= 5) strengths.push(`${stats.hours} hours of study logged`);
  else weaknesses.push(`Only ${stats.hours} hours logged — consistency beats intensity`);

  if (stats.labsSubmitted > 0) strengths.push(`${stats.labsSubmitted} lab(s) submitted with evidence`);
  else weaknesses.push("No labs submitted — reading without building does not produce competence");

  if (stats.averageScore >= 80) strengths.push(`Assessment average ${stats.averageScore}%`);
  else if (stats.assessments > 0) weaknesses.push(`Assessment average ${stats.averageScore}% — below the 80% competence line`);

  if (stats.marketInterviews > 0) strengths.push(`${stats.marketInterviews} market conversation(s)`);
  if (stats.salesActivities > 0) strengths.push(`${stats.salesActivities} sales action(s) logged`);
  if (stats.cardsReviewed === 0) weaknesses.push("No revision completed — the queue compounds when ignored");

  // Priorities, in the order the platform actually cares about.
  const dueRows = await db
    .select({ n: s.reviewSchedule.id })
    .from(s.reviewSchedule)
    .where(and(eq(s.reviewSchedule.userId, user.id), eq(s.reviewSchedule.suspended, false)));
  if (dueRows.length > 0 && stats.cardsReviewed === 0) priorities.push("Clear the revision queue before new lessons");
  if (stats.labsSubmitted === 0) priorities.push("Complete and submit one lab with real evidence");
  if (stats.marketInterviews === 0) priorities.push("Book at least two market conversations");
  if (stats.lessonsCompleted === 0) priorities.push("Complete the next lesson in the current module");
  if (priorities.length === 0) priorities.push("Maintain the cadence — pick the weakest mastery dimension and attack it");

  const existing = await db
    .select()
    .from(s.weeklyReviews)
    .where(and(eq(s.weeklyReviews.userId, user.id), eq(s.weeklyReviews.weekStart, weekStart)))
    .limit(1);

  const payload = { stats, strengths, weaknesses, priorities };
  if (existing[0]) {
    await db.update(s.weeklyReviews).set(payload).where(eq(s.weeklyReviews.id, existing[0].id));
  } else {
    await db.insert(s.weeklyReviews).values({ userId: user.id, weekStart, ...payload });
  }

  revalidatePath("/progress");
  return { ok: true as const };
}

/* ------------------------------------------------------------------ */
/* Admin content editing                                               */
/* ------------------------------------------------------------------ */

export async function updateLessonContent(lessonId: number, form: FormData) {
  await requireUser();
  await db
    .update(s.lessons)
    .set({
      title: String(form.get("title") ?? "").trim(),
      summary: String(form.get("summary") ?? "").trim(),
      estimatedMinutes: Number(form.get("estimatedMinutes") ?? 25) || 25,
      objectives: splitLines(form.get("objectives")),
      ascendExample: String(form.get("ascendExample") ?? "").trim(),
      workedExample: String(form.get("workedExample") ?? "").trim(),
      commonMistakes: splitLines(form.get("commonMistakes")),
      practicalExercise: String(form.get("practicalExercise") ?? "").trim(),
      summaryText: String(form.get("summaryText") ?? "").trim(),
      editedByUser: true,
    })
    .where(eq(s.lessons.id, lessonId));
  revalidatePath("/learn", "layout");
  revalidatePath("/admin");
}

export async function addQuestion(form: FormData) {
  await requireUser();
  const lessonId = Number(form.get("lessonId"));
  const lesson = (await db.select().from(s.lessons).where(eq(s.lessons.id, lessonId)).limit(1))[0];
  if (!lesson) return;

  const topic = (
    await db.select().from(s.lessonTopics).where(eq(s.lessonTopics.lessonId, lessonId)).limit(1)
  )[0];

  const type = String(form.get("type") ?? "multiple-choice") as s.QuestionType;
  const options = splitLines(form.get("options"));
  const correctRaw = String(form.get("correct") ?? "").trim();

  await db.insert(s.questions).values({
    slug: `custom-${lessonId}-${Date.now()}`,
    lessonId,
    moduleId: lesson.moduleId,
    topicId: topic?.topicId ?? null,
    type,
    dimension: String(form.get("dimension") ?? "knowledge") as Dimension,
    difficulty: Number(form.get("difficulty") ?? 2) || 2,
    prompt: String(form.get("prompt") ?? "").trim(),
    options,
    correct: parseCorrect(type, correctRaw),
    rubric: splitLines(form.get("rubric")).map((point) => ({ point, weight: 1 })),
    explanation: String(form.get("explanation") ?? "").trim(),
    isKnowledgeCheck: form.get("isKnowledgeCheck") === "on",
    editedByUser: true,
  });

  revalidatePath("/admin");
  revalidatePath("/learn", "layout");
}

export async function addFlashcard(form: FormData) {
  await requireUser();
  const lessonId = Number(form.get("lessonId"));
  const topic = (
    await db.select().from(s.lessonTopics).where(eq(s.lessonTopics.lessonId, lessonId)).limit(1)
  )[0];

  await db.insert(s.flashcards).values({
    slug: `custom-card-${lessonId}-${Date.now()}`,
    lessonId,
    topicId: topic?.topicId ?? null,
    front: String(form.get("front") ?? "").trim(),
    back: String(form.get("back") ?? "").trim(),
    hint: String(form.get("hint") ?? "").trim(),
    editedByUser: true,
  });

  revalidatePath("/admin");
  revalidatePath("/revision");
}

export async function deleteQuestion(id: number) {
  await requireUser();
  await db.delete(s.questions).where(eq(s.questions.id, id));
  revalidatePath("/admin");
}

export async function deleteFlashcard(id: number) {
  await requireUser();
  await db.delete(s.flashcards).where(eq(s.flashcards.id, id));
  revalidatePath("/admin");
}

function splitLines(value: FormDataEntryValue | null): string[] {
  return String(value ?? "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
}

function parseCorrect(type: s.QuestionType, raw: string): number | number[] | string[] | null {
  if (!raw) return null;
  if (type === "multi-select") {
    return raw
      .split(",")
      .map((n) => Number(n.trim()))
      .filter((n) => Number.isFinite(n));
  }
  if (type === "multiple-choice" || type === "true-false" || type === "calculation") {
    const n = Number(raw);
    return Number.isFinite(n) ? n : null;
  }
  return raw.split(",").map((x) => x.trim());
}
