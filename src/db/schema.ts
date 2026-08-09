/**
 * ASCEND BUSINESS MASTERY — data model
 *
 * SQLite via Drizzle. The schema is deliberately written so it maps 1:1 onto
 * Postgres/Supabase later (integer PKs -> bigserial, `text` JSON columns ->
 * jsonb, unix-epoch integers -> timestamptz). Nothing here depends on a
 * SQLite-only feature.
 */
import { sql } from "drizzle-orm";
import {
  index,
  integer,
  real,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";

const now = sql`(unixepoch())`;

/** Helper: a JSON blob stored as text. */
const json = (name: string) => text(name, { mode: "json" });

/* ------------------------------------------------------------------ */
/* Identity                                                            */
/* ------------------------------------------------------------------ */

export const users = sqliteTable("users", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  passwordHash: text("password_hash").notNull(),
  role: text("role").notNull().default("owner"), // owner | admin
  timezone: text("timezone").notNull().default("Australia/Brisbane"),
  dailyGoalMinutes: integer("daily_goal_minutes").notNull().default(60),
  theme: text("theme").notNull().default("system"), // system | dark | light
  createdAt: integer("created_at").notNull().default(now),
});

export const sessions = sqliteTable(
  "sessions",
  {
    id: text("id").primaryKey(),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    createdAt: integer("created_at").notNull().default(now),
    expiresAt: integer("expires_at").notNull(),
  },
  (t) => [index("sessions_user_idx").on(t.userId)],
);

/* ------------------------------------------------------------------ */
/* Curriculum structure                                                */
/* ------------------------------------------------------------------ */

export const terms = sqliteTable("terms", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slug: text("slug").notNull().unique(),
  number: integer("number").notNull(),
  title: text("title").notNull(),
  subtitle: text("subtitle").notNull().default(""),
  outcome: text("outcome").notNull().default(""),
  description: text("description").notNull().default(""),
  /** Term 4 is optional and does not count toward core graduation. */
  isOptional: integer("is_optional", { mode: "boolean" }).notNull().default(false),
  /** Human-readable business milestones that justify unlocking (Term 4). */
  unlockTriggers: json("unlock_triggers").$type<string[]>().default([]),
  award: text("award").notNull().default(""),
  orderIndex: integer("order_index").notNull().default(0),
  editedByUser: integer("edited_by_user", { mode: "boolean" }).notNull().default(false),
});

export const modules = sqliteTable(
  "modules",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    termId: integer("term_id")
      .notNull()
      .references(() => terms.id, { onDelete: "cascade" }),
    slug: text("slug").notNull().unique(),
    number: integer("number").notNull(),
    title: text("title").notNull(),
    summary: text("summary").notNull().default(""),
    outcome: text("outcome").notNull().default(""),
    track: text("track").notNull().default("core"), // core | seller | operator | certification | growth
    orderIndex: integer("order_index").notNull().default(0),
    editedByUser: integer("edited_by_user", { mode: "boolean" }).notNull().default(false),
  },
  (t) => [index("modules_term_idx").on(t.termId)],
);

export type LessonBlock =
  | { kind: "prose"; body: string }
  | { kind: "callout"; tone: "note" | "warning" | "danger" | "ascend"; title: string; body: string }
  | { kind: "diagram"; title: string; caption?: string; nodes: string[][] }
  | { kind: "table"; title?: string; headers: string[]; rows: string[][] }
  | { kind: "code"; language: string; caption?: string; body: string };

export const lessons = sqliteTable(
  "lessons",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    moduleId: integer("module_id")
      .notNull()
      .references(() => modules.id, { onDelete: "cascade" }),
    slug: text("slug").notNull().unique(),
    number: integer("number").notNull(),
    title: text("title").notNull(),
    summary: text("summary").notNull().default(""),
    estimatedMinutes: integer("estimated_minutes").notNull().default(25),
    /** 1. Learning objectives */
    objectives: json("objectives").$type<string[]>().default([]),
    /** 2/3. Explanation + diagrams, as an ordered block list */
    blocks: json("blocks").$type<LessonBlock[]>().default([]),
    /** 4. Key terminology */
    keyTerms: json("key_terms").$type<{ term: string; definition: string }[]>().default([]),
    /** 5. Ascend example */
    ascendExample: text("ascend_example").notNull().default(""),
    /** 6. Worked example */
    workedExample: text("worked_example").notNull().default(""),
    /** 7. Common mistakes */
    commonMistakes: json("common_mistakes").$type<string[]>().default([]),
    /** 9. Practical exercise */
    practicalExercise: text("practical_exercise").notNull().default(""),
    /** 10. Summary */
    summaryText: text("summary_text").notNull().default(""),
    /** 12. Further study */
    furtherStudy: json("further_study").$type<{ label: string; url?: string }[]>().default([]),
    orderIndex: integer("order_index").notNull().default(0),
    editedByUser: integer("edited_by_user", { mode: "boolean" }).notNull().default(false),
  },
  (t) => [index("lessons_module_idx").on(t.moduleId)],
);

/** A concept. Mastery and spaced repetition hang off topics, not lessons. */
export const topics = sqliteTable("topics", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  description: text("description").notNull().default(""),
});

/** A durable capability. Skills form the knowledge graph. */
export const skills = sqliteTable("skills", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  description: text("description").notNull().default(""),
  category: text("category").notNull().default("technical"),
});

/** Directed edge: `fromSkill` contributes to `toSkill`. */
export const skillEdges = sqliteTable(
  "skill_edges",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    fromSkillId: integer("from_skill_id")
      .notNull()
      .references(() => skills.id, { onDelete: "cascade" }),
    toSkillId: integer("to_skill_id")
      .notNull()
      .references(() => skills.id, { onDelete: "cascade" }),
    label: text("label").notNull().default("contributes to"),
    weight: real("weight").notNull().default(1),
  },
  (t) => [uniqueIndex("skill_edge_uniq").on(t.fromSkillId, t.toSkillId)],
);

export const lessonTopics = sqliteTable(
  "lesson_topics",
  {
    lessonId: integer("lesson_id")
      .notNull()
      .references(() => lessons.id, { onDelete: "cascade" }),
    topicId: integer("topic_id")
      .notNull()
      .references(() => topics.id, { onDelete: "cascade" }),
  },
  (t) => [uniqueIndex("lesson_topic_uniq").on(t.lessonId, t.topicId)],
);

export const topicSkills = sqliteTable(
  "topic_skills",
  {
    topicId: integer("topic_id")
      .notNull()
      .references(() => topics.id, { onDelete: "cascade" }),
    skillId: integer("skill_id")
      .notNull()
      .references(() => skills.id, { onDelete: "cascade" }),
  },
  (t) => [uniqueIndex("topic_skill_uniq").on(t.topicId, t.skillId)],
);

/* ------------------------------------------------------------------ */
/* Software lab                                                        */
/* ------------------------------------------------------------------ */

export const softwareTools = sqliteTable("software_tools", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  /** MASTER | LEARN | UNDERSTAND | OPTIONAL */
  tier: text("tier").notNull().default("LEARN"),
  category: text("category").notNull().default("general"),
  tagline: text("tagline").notNull().default(""),
  whyAscendUses: text("why_ascend_uses").notNull().default(""),
  whatToLearn: json("what_to_learn").$type<string[]>().default([]),
  underlyingConcepts: json("underlying_concepts").$type<string[]>().default([]),
  commonProblems: json("common_problems").$type<{ problem: string; fix: string }[]>().default([]),
  integrations: json("integrations").$type<string[]>().default([]),
  alternatives: json("alternatives").$type<{ name: string; when: string }[]>().default([]),
  costNotes: text("cost_notes").notNull().default(""),
  lockInNotes: text("lock_in_notes").notNull().default(""),
  docsUrl: text("docs_url"),
  orderIndex: integer("order_index").notNull().default(0),
  editedByUser: integer("edited_by_user", { mode: "boolean" }).notNull().default(false),
});

export const softwareLessons = sqliteTable(
  "software_lessons",
  {
    toolId: integer("tool_id")
      .notNull()
      .references(() => softwareTools.id, { onDelete: "cascade" }),
    lessonId: integer("lesson_id")
      .notNull()
      .references(() => lessons.id, { onDelete: "cascade" }),
  },
  (t) => [uniqueIndex("software_lesson_uniq").on(t.toolId, t.lessonId)],
);

export const softwareSkills = sqliteTable(
  "software_skills",
  {
    toolId: integer("tool_id")
      .notNull()
      .references(() => softwareTools.id, { onDelete: "cascade" }),
    skillId: integer("skill_id")
      .notNull()
      .references(() => skills.id, { onDelete: "cascade" }),
  },
  (t) => [uniqueIndex("software_skill_uniq").on(t.toolId, t.skillId)],
);

/** Periodic "is this still the right tool?" review. */
export const stackReviews = sqliteTable("stack_reviews", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  toolId: integer("tool_id")
    .notNull()
    .references(() => softwareTools.id, { onDelete: "cascade" }),
  reviewedAt: integer("reviewed_at").notNull().default(now),
  stillBest: text("still_best").notNull().default("yes"), // yes | unsure | no
  pricingChanged: text("pricing_changed").notNull().default(""),
  functionalityChanged: text("functionality_changed").notNull().default(""),
  betterAlternative: text("better_alternative").notNull().default(""),
  reliabilityConcerns: text("reliability_concerns").notNull().default(""),
  vendorDependencyRisk: text("vendor_dependency_risk").notNull().default(""),
  decision: text("decision").notNull().default("keep"), // keep | trial-alternative | replace | reduce-dependency
  notes: text("notes").notNull().default(""),
  nextReviewAt: integer("next_review_at").notNull(),
});

/* ------------------------------------------------------------------ */
/* Progress                                                            */
/* ------------------------------------------------------------------ */

export const lessonProgress = sqliteTable(
  "lesson_progress",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    lessonId: integer("lesson_id")
      .notNull()
      .references(() => lessons.id, { onDelete: "cascade" }),
    /** not-started | reading | read | practised — "read" is never "competent". */
    status: text("status").notNull().default("not-started"),
    secondsSpent: integer("seconds_spent").notNull().default(0),
    knowledgeCheckScore: real("knowledge_check_score"),
    startedAt: integer("started_at"),
    completedAt: integer("completed_at"),
    practisedAt: integer("practised_at"),
    notes: text("notes").notNull().default(""),
  },
  (t) => [uniqueIndex("lesson_progress_uniq").on(t.userId, t.lessonId)],
);

export const studySessions = sqliteTable(
  "study_sessions",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    kind: text("kind").notNull().default("lesson"), // lesson | revision | quiz | lab | simulator | tutor
    refType: text("ref_type"),
    refId: integer("ref_id"),
    seconds: integer("seconds").notNull().default(0),
    startedAt: integer("started_at").notNull().default(now),
    endedAt: integer("ended_at"),
  },
  (t) => [index("study_sessions_user_idx").on(t.userId, t.startedAt)],
);

/* ------------------------------------------------------------------ */
/* Assessment                                                          */
/* ------------------------------------------------------------------ */

export type QuestionType =
  | "multiple-choice"
  | "multi-select"
  | "true-false"
  | "short-answer"
  | "explain"
  | "scenario"
  | "calculation"
  | "workflow-design"
  | "troubleshooting"
  | "sales-response";

/** The five mastery dimensions. A high MCQ score must never hide weak practice. */
export type Dimension =
  | "knowledge"
  | "practical"
  | "troubleshooting"
  | "sales"
  | "operations";

export const questions = sqliteTable(
  "questions",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    slug: text("slug").notNull().unique(),
    lessonId: integer("lesson_id").references(() => lessons.id, { onDelete: "cascade" }),
    moduleId: integer("module_id").references(() => modules.id, { onDelete: "cascade" }),
    topicId: integer("topic_id").references(() => topics.id, { onDelete: "set null" }),
    type: text("type").$type<QuestionType>().notNull(),
    dimension: text("dimension").$type<Dimension>().notNull().default("knowledge"),
    difficulty: integer("difficulty").notNull().default(2), // 1..5
    prompt: text("prompt").notNull(),
    context: text("context").notNull().default(""),
    options: json("options").$type<string[]>().default([]),
    /** Indices for choice questions; accepted strings/number for others. */
    correct: json("correct").$type<number[] | string[] | number>(),
    tolerance: real("tolerance"),
    unit: text("unit").notNull().default(""),
    /** For free-text: the points a good answer must hit. */
    rubric: json("rubric").$type<{ point: string; weight: number }[]>().default([]),
    explanation: text("explanation").notNull().default(""),
    /** Used by the knowledge check inside a lesson. */
    isKnowledgeCheck: integer("is_knowledge_check", { mode: "boolean" }).notNull().default(false),
    tags: json("tags").$type<string[]>().default([]),
    editedByUser: integer("edited_by_user", { mode: "boolean" }).notNull().default(false),
  },
  (t) => [
    index("questions_lesson_idx").on(t.lessonId),
    index("questions_topic_idx").on(t.topicId),
  ],
);

export const quizAttempts = sqliteTable(
  "quiz_attempts",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    /** lesson | module | term | topic | weakest | certification | custom */
    scope: text("scope").notNull().default("lesson"),
    scopeId: integer("scope_id"),
    scopeLabel: text("scope_label").notNull().default(""),
    mode: text("mode").notNull().default("practice"), // practice | exam
    questionIds: json("question_ids").$type<number[]>().default([]),
    score: real("score").notNull().default(0),
    total: real("total").notNull().default(0),
    startedAt: integer("started_at").notNull().default(now),
    completedAt: integer("completed_at"),
  },
  (t) => [index("quiz_attempts_user_idx").on(t.userId, t.startedAt)],
);

export const answers = sqliteTable(
  "answers",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    attemptId: integer("attempt_id")
      .notNull()
      .references(() => quizAttempts.id, { onDelete: "cascade" }),
    questionId: integer("question_id")
      .notNull()
      .references(() => questions.id, { onDelete: "cascade" }),
    response: json("response").$type<unknown>(),
    isCorrect: integer("is_correct", { mode: "boolean" }),
    score: real("score").notNull().default(0),
    maxScore: real("max_score").notNull().default(1),
    feedback: text("feedback").notNull().default(""),
    gradedBy: text("graded_by").notNull().default("auto"), // auto | ai | self
    answeredAt: integer("answered_at").notNull().default(now),
  },
  (t) => [index("answers_attempt_idx").on(t.attemptId)],
);

export const masteryScores = sqliteTable(
  "mastery_scores",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    /** Exactly one of topicId / skillId is set. */
    topicId: integer("topic_id").references(() => topics.id, { onDelete: "cascade" }),
    skillId: integer("skill_id").references(() => skills.id, { onDelete: "cascade" }),
    dimension: text("dimension").$type<Dimension>().notNull(),
    score: real("score").notNull().default(0), // 0..100
    samples: integer("samples").notNull().default(0),
    lastEvidenceAt: integer("last_evidence_at"),
    updatedAt: integer("updated_at").notNull().default(now),
  },
  (t) => [
    uniqueIndex("mastery_topic_uniq").on(t.userId, t.topicId, t.dimension),
    uniqueIndex("mastery_skill_uniq").on(t.userId, t.skillId, t.dimension),
  ],
);

/* ------------------------------------------------------------------ */
/* Spaced repetition                                                   */
/* ------------------------------------------------------------------ */

export const flashcards = sqliteTable(
  "flashcards",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    slug: text("slug").notNull().unique(),
    lessonId: integer("lesson_id").references(() => lessons.id, { onDelete: "cascade" }),
    topicId: integer("topic_id").references(() => topics.id, { onDelete: "set null" }),
    front: text("front").notNull(),
    back: text("back").notNull(),
    hint: text("hint").notNull().default(""),
    editedByUser: integer("edited_by_user", { mode: "boolean" }).notNull().default(false),
  },
  (t) => [index("flashcards_lesson_idx").on(t.lessonId)],
);

export const reviewSchedule = sqliteTable(
  "review_schedule",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    cardType: text("card_type").notNull(), // flashcard | question
    cardId: integer("card_id").notNull(),
    topicId: integer("topic_id").references(() => topics.id, { onDelete: "set null" }),
    /** Index into the interval ladder: 0d, 1d, 3d, 7d, 14d, 30d, 60d, 90d. */
    stage: integer("stage").notNull().default(0),
    intervalDays: real("interval_days").notNull().default(0),
    ease: real("ease").notNull().default(2.5),
    dueAt: integer("due_at").notNull(),
    reps: integer("reps").notNull().default(0),
    lapses: integer("lapses").notNull().default(0),
    lastGrade: text("last_grade"), // again | hard | good | easy
    lastReviewedAt: integer("last_reviewed_at"),
    suspended: integer("suspended", { mode: "boolean" }).notNull().default(false),
  },
  (t) => [
    uniqueIndex("review_card_uniq").on(t.userId, t.cardType, t.cardId),
    index("review_due_idx").on(t.userId, t.dueAt),
  ],
);

/* ------------------------------------------------------------------ */
/* Practical training                                                  */
/* ------------------------------------------------------------------ */

export const labs = sqliteTable(
  "labs",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    slug: text("slug").notNull().unique(),
    moduleId: integer("module_id").references(() => modules.id, { onDelete: "set null" }),
    title: text("title").notNull(),
    kind: text("kind").notNull().default("build"), // build | break-fix | audit | drill
    dimension: text("dimension").$type<Dimension>().notNull().default("practical"),
    difficulty: integer("difficulty").notNull().default(2),
    estimatedMinutes: integer("estimated_minutes").notNull().default(60),
    brief: text("brief").notNull().default(""),
    steps: json("steps").$type<string[]>().default([]),
    deliverables: json("deliverables").$type<string[]>().default([]),
    /** screenshot | url | notes | diagram | repo | config | reflection | client-feedback */
    evidenceTypes: json("evidence_types").$type<string[]>().default([]),
    /** Deliberate breakage the lab introduces after the happy path works. */
    breakScenarios: json("break_scenarios").$type<{ symptom: string; hiddenCause: string }[]>().default([]),
    successCriteria: json("success_criteria").$type<string[]>().default([]),
    toolSlugs: json("tool_slugs").$type<string[]>().default([]),
    orderIndex: integer("order_index").notNull().default(0),
    editedByUser: integer("edited_by_user", { mode: "boolean" }).notNull().default(false),
  },
  (t) => [index("labs_module_idx").on(t.moduleId)],
);

export const labSubmissions = sqliteTable(
  "lab_submissions",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    labId: integer("lab_id")
      .notNull()
      .references(() => labs.id, { onDelete: "cascade" }),
    status: text("status").notNull().default("in-progress"), // in-progress | submitted | passed | needs-work
    evidence: json("evidence").$type<{ type: string; label: string; value: string }[]>().default([]),
    reflection: text("reflection").notNull().default(""),
    whatBroke: text("what_broke").notNull().default(""),
    howIFixedIt: text("how_i_fixed_it").notNull().default(""),
    selfScore: real("self_score"),
    verifiedScore: real("verified_score"),
    feedback: text("feedback").notNull().default(""),
    submittedAt: integer("submitted_at"),
    updatedAt: integer("updated_at").notNull().default(now),
  },
  (t) => [uniqueIndex("lab_submission_uniq").on(t.userId, t.labId)],
);

export const projects = sqliteTable("projects", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slug: text("slug").notNull().unique(),
  termId: integer("term_id").references(() => terms.id, { onDelete: "set null" }),
  title: text("title").notNull(),
  kind: text("kind").notNull().default("capstone"), // capstone | build | plan
  brief: text("brief").notNull().default(""),
  requirements: json("requirements").$type<string[]>().default([]),
  stages: json("stages").$type<string[]>().default([]),
  rubric: json("rubric").$type<{ criterion: string; weight: number; description: string }[]>().default([]),
  failureInjections: json("failure_injections").$type<{ symptom: string; hiddenCause: string }[]>().default([]),
  orderIndex: integer("order_index").notNull().default(0),
  editedByUser: integer("edited_by_user", { mode: "boolean" }).notNull().default(false),
});

export const projectEvidence = sqliteTable(
  "project_evidence",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    projectId: integer("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    stage: text("stage").notNull().default(""),
    kind: text("kind").notNull().default("notes"),
    title: text("title").notNull(),
    url: text("url"),
    body: text("body").notNull().default(""),
    createdAt: integer("created_at").notNull().default(now),
  },
  (t) => [index("project_evidence_idx").on(t.userId, t.projectId)],
);

/* ------------------------------------------------------------------ */
/* Certification + gates                                               */
/* ------------------------------------------------------------------ */

export type GateKey = "knowledge" | "build" | "failure" | "client-scenario";

export const certifications = sqliteTable("certifications", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  termId: integer("term_id").references(() => terms.id, { onDelete: "set null" }),
  summary: text("summary").notNull().default(""),
  /** Ordered gates: knowledge -> build -> failure -> client-scenario. */
  gates: json("gates")
    .$type<{ key: GateKey; title: string; description: string; passMark: number; requires: string[] }[]>()
    .default([]),
  moduleSlugs: json("module_slugs").$type<string[]>().default([]),
  skillSlugs: json("skill_slugs").$type<string[]>().default([]),
  orderIndex: integer("order_index").notNull().default(0),
  editedByUser: integer("edited_by_user", { mode: "boolean" }).notNull().default(false),
});

export const certificationAttempts = sqliteTable(
  "certification_attempts",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    certificationId: integer("certification_id")
      .notNull()
      .references(() => certifications.id, { onDelete: "cascade" }),
    gate: text("gate").$type<GateKey>().notNull(),
    status: text("status").notNull().default("attempted"), // attempted | passed | failed
    score: real("score").notNull().default(0),
    evidence: json("evidence").$type<{ label: string; value: string }[]>().default([]),
    notes: text("notes").notNull().default(""),
    decidedAt: integer("decided_at").notNull().default(now),
  },
  (t) => [index("cert_attempt_idx").on(t.userId, t.certificationId)],
);

/** Milestone gates such as TECHNICAL CLIENT READY. */
export const gates = sqliteTable("gates", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  termId: integer("term_id").references(() => terms.id, { onDelete: "set null" }),
  description: text("description").notNull().default(""),
  unlocks: text("unlocks").notNull().default(""),
  requirements: json("requirements")
    .$type<{ key: string; label: string; kind: string; ref: string; threshold: number }[]>()
    .default([]),
  orderIndex: integer("order_index").notNull().default(0),
  editedByUser: integer("edited_by_user", { mode: "boolean" }).notNull().default(false),
});

/* ------------------------------------------------------------------ */
/* Business development                                                */
/* ------------------------------------------------------------------ */

export const marketInterviews = sqliteTable(
  "market_interviews",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    business: text("business").notNull(),
    industry: text("industry").notNull().default(""),
    contactRole: text("contact_role").notNull().default(""),
    problems: text("problems").notNull().default(""),
    currentSystem: text("current_system").notNull().default(""),
    bottlenecks: text("bottlenecks").notNull().default(""),
    potentialSolution: text("potential_solution").notNull().default(""),
    objections: text("objections").notNull().default(""),
    costOfProblem: text("cost_of_problem").notNull().default(""),
    /** none | curious | would-pay | asked-for-quote */
    willingnessToPay: text("willingness_to_pay").notNull().default("none"),
    notes: text("notes").notNull().default(""),
    tags: json("tags").$type<string[]>().default([]),
    interviewedAt: integer("interviewed_at").notNull().default(now),
  },
  (t) => [index("interviews_user_idx").on(t.userId, t.interviewedAt)],
);

export const salesActivities = sqliteTable(
  "sales_activities",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    prospect: text("prospect").notNull(),
    /** research | cold-email | cold-call | dm | referral | follow-up | discovery | proposal | negotiation | close */
    type: text("type").notNull().default("cold-email"),
    channel: text("channel").notNull().default(""),
    outcome: text("outcome").notNull().default("pending"), // pending | no-response | replied | meeting | won | lost
    stage: text("stage").notNull().default("prospect"),
    valueSetup: real("value_setup").notNull().default(0),
    valueMonthly: real("value_monthly").notNull().default(0),
    nextStep: text("next_step").notNull().default(""),
    nextStepAt: integer("next_step_at"),
    notes: text("notes").notNull().default(""),
    occurredAt: integer("occurred_at").notNull().default(now),
  },
  (t) => [index("sales_user_idx").on(t.userId, t.occurredAt)],
);

export const clientProjects = sqliteTable(
  "client_projects",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    clientName: text("client_name").notNull(),
    industry: text("industry").notNull().default(""),
    services: json("services").$type<string[]>().default([]),
    packageSlug: text("package_slug").notNull().default(""),
    /** scoped | contracted | onboarding | building | qa | launched | supporting | offboarded */
    stage: text("stage").notNull().default("scoped"),
    setupFee: real("setup_fee").notNull().default(0),
    monthly: real("monthly").notNull().default(0),
    estimatedHours: real("estimated_hours").notNull().default(0),
    actualHours: real("actual_hours").notNull().default(0),
    softwareCostMonthly: real("software_cost_monthly").notNull().default(0),
    isFirstPayingClient: integer("is_first_paying_client", { mode: "boolean" }).notNull().default(false),
    startedAt: integer("started_at"),
    launchedAt: integer("launched_at"),
    notes: text("notes").notNull().default(""),
  },
  (t) => [index("clients_user_idx").on(t.userId)],
);

export const portfolioItems = sqliteTable(
  "portfolio_items",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    /** build | case-study | automation | audit | diagram | sop | document */
    kind: text("kind").notNull().default("build"),
    summary: text("summary").notNull().default(""),
    body: text("body").notNull().default(""),
    url: text("url"),
    repoUrl: text("repo_url"),
    sourceType: text("source_type").notNull().default("manual"), // manual | lab | project | certification
    sourceId: integer("source_id"),
    outcomeMetrics: text("outcome_metrics").notNull().default(""),
    tags: json("tags").$type<string[]>().default([]),
    createdAt: integer("created_at").notNull().default(now),
  },
  (t) => [index("portfolio_user_idx").on(t.userId, t.createdAt)],
);

/* ------------------------------------------------------------------ */
/* Simulator                                                           */
/* ------------------------------------------------------------------ */

export const simulatorScenarios = sqliteTable("simulator_scenarios", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  /** client | technical | financial | people | security | vendor */
  category: text("category").notNull().default("client"),
  dimension: text("dimension").$type<Dimension>().notNull().default("operations"),
  difficulty: integer("difficulty").notNull().default(2),
  termNumber: integer("term_number").notNull().default(1),
  situation: text("situation").notNull(),
  question: text("question").notNull().default("What do you do, and why?"),
  /** The trade-offs a good answer weighs. Scoring is on principles, not one "right" answer. */
  principles: json("principles").$type<{ principle: string; weight: number }[]>().default([]),
  strongAnswerPoints: json("strong_answer_points").$type<string[]>().default([]),
  traps: json("traps").$type<string[]>().default([]),
  followUp: text("follow_up").notNull().default(""),
  debrief: text("debrief").notNull().default(""),
  orderIndex: integer("order_index").notNull().default(0),
  editedByUser: integer("edited_by_user", { mode: "boolean" }).notNull().default(false),
});

export const simulatorAttempts = sqliteTable(
  "simulator_attempts",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    scenarioId: integer("scenario_id")
      .notNull()
      .references(() => simulatorScenarios.id, { onDelete: "cascade" }),
    decision: text("decision").notNull(),
    reasoning: text("reasoning").notNull(),
    score: real("score").notNull().default(0),
    principleHits: json("principle_hits").$type<string[]>().default([]),
    principleMisses: json("principle_misses").$type<string[]>().default([]),
    trapsTriggered: json("traps_triggered").$type<string[]>().default([]),
    feedback: text("feedback").notNull().default(""),
    gradedBy: text("graded_by").notNull().default("heuristic"), // heuristic | ai
    createdAt: integer("created_at").notNull().default(now),
  },
  (t) => [index("sim_attempt_idx").on(t.userId, t.createdAt)],
);

/* ------------------------------------------------------------------ */
/* Reviews, pricing, config                                            */
/* ------------------------------------------------------------------ */

export const weeklyReviews = sqliteTable(
  "weekly_reviews",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    weekStart: integer("week_start").notNull(),
    stats: json("stats").$type<Record<string, number>>().default({}),
    strengths: json("strengths").$type<string[]>().default([]),
    weaknesses: json("weaknesses").$type<string[]>().default([]),
    priorities: json("priorities").$type<string[]>().default([]),
    notes: text("notes").notNull().default(""),
    createdAt: integer("created_at").notNull().default(now),
  },
  (t) => [uniqueIndex("weekly_review_uniq").on(t.userId, t.weekStart)],
);

/** Ascend's real packages. Pricing exercises read from here, so changing a
 *  number here changes every calculation and worked answer in the platform. */
export const pricingPackages = sqliteTable("pricing_packages", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  positioning: text("positioning").notNull().default(""),
  setupFee: real("setup_fee").notNull().default(0),
  monthlyFee: real("monthly_fee").notNull().default(0),
  /** Assumptions used by the finance exercises. */
  deliveryHours: real("delivery_hours").notNull().default(0),
  monthlySupportHours: real("monthly_support_hours").notNull().default(0),
  softwareCostMonthly: real("software_cost_monthly").notNull().default(0),
  contractorCostPerHour: real("contractor_cost_per_hour").notNull().default(0),
  inclusions: json("inclusions").$type<string[]>().default([]),
  exclusions: json("exclusions").$type<string[]>().default([]),
  orderIndex: integer("order_index").notNull().default(0),
});

/** Global editable assumptions (target hourly rate, fixed costs, GST, etc). */
export const appConfig = sqliteTable("app_config", {
  key: text("key").primaryKey(),
  value: json("value").$type<unknown>(),
  label: text("label").notNull().default(""),
  group: text("group").notNull().default("general"),
  unit: text("unit").notNull().default(""),
  updatedAt: integer("updated_at").notNull().default(now),
});

/** AI tutor conversations, so the tutor can hold context across sessions. */
export const tutorThreads = sqliteTable(
  "tutor_threads",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: text("title").notNull().default("New conversation"),
    mode: text("mode").notNull().default("tutor"), // tutor | exam | roleplay | hint-only
    contextType: text("context_type"),
    contextId: integer("context_id"),
    createdAt: integer("created_at").notNull().default(now),
    updatedAt: integer("updated_at").notNull().default(now),
  },
  (t) => [index("tutor_threads_user_idx").on(t.userId, t.updatedAt)],
);

export const tutorMessages = sqliteTable(
  "tutor_messages",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    threadId: integer("thread_id")
      .notNull()
      .references(() => tutorThreads.id, { onDelete: "cascade" }),
    role: text("role").notNull(), // user | assistant | system
    content: text("content").notNull(),
    createdAt: integer("created_at").notNull().default(now),
  },
  (t) => [index("tutor_messages_thread_idx").on(t.threadId, t.createdAt)],
);
