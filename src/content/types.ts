import type { Dimension, GateKey, LessonBlock, QuestionType } from "@/db/schema";

/**
 * Authoring types for Ascend course content.
 *
 * Content lives here as structured data, is seeded into the database, and is
 * editable afterwards through the admin CMS. Nothing about the curriculum is
 * hard-coded into UI components.
 */

export type QuestionSeed = {
  slug: string;
  type: QuestionType;
  dimension?: Dimension;
  difficulty?: 1 | 2 | 3 | 4 | 5;
  prompt: string;
  context?: string;
  options?: string[];
  /** Index (or indices) for choice questions; number for calculations; strings for short answer. */
  correct?: number | number[] | string[];
  tolerance?: number;
  unit?: string;
  rubric?: { point: string; weight: number }[];
  explanation: string;
  knowledgeCheck?: boolean;
  tags?: string[];
  topic?: string;
};

export type CardSeed = { front: string; back: string; hint?: string };

export type LessonSeed = {
  slug: string;
  title: string;
  summary: string;
  minutes?: number;
  objectives: string[];
  blocks: LessonBlock[];
  keyTerms?: [string, string][];
  ascendExample: string;
  workedExample?: string;
  mistakes: string[];
  exercise: string;
  summaryText: string;
  further?: { label: string; url?: string }[];
  topics: string[];
  tools?: string[];
  cards?: CardSeed[];
  questions?: QuestionSeed[];
};

export type ModuleSeed = {
  slug: string;
  number: number;
  title: string;
  summary: string;
  outcome?: string;
  track?: "core" | "seller" | "operator" | "certification" | "growth" | "ceo";
  lessons: LessonSeed[];
};

export type TermSeed = {
  slug: string;
  number: number;
  title: string;
  subtitle: string;
  outcome: string;
  description: string;
  isOptional?: boolean;
  unlockTriggers?: string[];
  award?: string;
  modules: ModuleSeed[];
};

export type TopicSeed = {
  slug: string;
  title: string;
  description: string;
  skills: string[];
};

export type SkillSeed = {
  slug: string;
  title: string;
  description: string;
  category: "technical" | "commercial" | "operational" | "reliability" | "judgement";
};

export type SkillEdgeSeed = { from: string; to: string; label?: string; weight?: number };

export type ToolSeed = {
  slug: string;
  name: string;
  tier: "MASTER" | "LEARN" | "UNDERSTAND" | "OPTIONAL";
  category: string;
  tagline: string;
  whyAscendUses: string;
  whatToLearn: string[];
  underlyingConcepts: string[];
  commonProblems: { problem: string; fix: string }[];
  integrations: string[];
  alternatives: { name: string; when: string }[];
  costNotes?: string;
  lockInNotes?: string;
  docsUrl?: string;
  skills?: string[];
};

export type LabSeed = {
  slug: string;
  module: string;
  title: string;
  kind?: "build" | "break-fix" | "audit" | "drill";
  dimension?: Dimension;
  difficulty?: 1 | 2 | 3 | 4 | 5;
  minutes?: number;
  brief: string;
  steps: string[];
  deliverables: string[];
  evidenceTypes: string[];
  breakScenarios?: { symptom: string; hiddenCause: string }[];
  successCriteria: string[];
  tools?: string[];
};

export type ProjectSeed = {
  slug: string;
  term: string;
  title: string;
  kind?: "capstone" | "build" | "plan";
  brief: string;
  requirements: string[];
  stages: string[];
  rubric: { criterion: string; weight: number; description: string }[];
  failureInjections?: { symptom: string; hiddenCause: string }[];
};

export type CertificationSeed = {
  slug: string;
  name: string;
  term: string;
  summary: string;
  gates: { key: GateKey; title: string; description: string; passMark: number; requires: string[] }[];
  moduleSlugs: string[];
  skillSlugs: string[];
};

export type GateSeed = {
  slug: string;
  name: string;
  term: string;
  description: string;
  unlocks: string;
  requirements: {
    key: string;
    label: string;
    /** module-mastery | topic-mastery | skill-mastery | dimension | labs | project | certification | count */
    kind: string;
    ref: string;
    threshold: number;
  }[];
};

export type ScenarioSeed = {
  slug: string;
  title: string;
  category: "client" | "technical" | "financial" | "people" | "security" | "vendor";
  dimension?: Dimension;
  difficulty?: 1 | 2 | 3 | 4 | 5;
  termNumber?: number;
  situation: string;
  question?: string;
  principles: { principle: string; weight: number }[];
  strongAnswerPoints: string[];
  traps: string[];
  followUp?: string;
  debrief: string;
};

export type PackageSeed = {
  slug: string;
  name: string;
  positioning: string;
  setupFee: number;
  monthlyFee: number;
  deliveryHours: number;
  monthlySupportHours: number;
  softwareCostMonthly: number;
  contractorCostPerHour: number;
  inclusions: string[];
  exclusions: string[];
};

/* --------------------------- authoring shorthands --------------------------- */

export const prose = (body: string): LessonBlock => ({ kind: "prose", body });

export const note = (title: string, body: string): LessonBlock => ({
  kind: "callout",
  tone: "note",
  title,
  body,
});

export const warn = (title: string, body: string): LessonBlock => ({
  kind: "callout",
  tone: "warning",
  title,
  body,
});

export const danger = (title: string, body: string): LessonBlock => ({
  kind: "callout",
  tone: "danger",
  title,
  body,
});

export const ascend = (title: string, body: string): LessonBlock => ({
  kind: "callout",
  tone: "ascend",
  title,
  body,
});

/** A flow diagram: each inner array is a rank of parallel nodes. */
export const flow = (title: string, nodes: string[][], caption?: string): LessonBlock => ({
  kind: "diagram",
  title,
  caption,
  nodes,
});

export const table = (headers: string[], rows: string[][], title?: string): LessonBlock => ({
  kind: "table",
  title,
  headers,
  rows,
});

export const code = (language: string, body: string, caption?: string): LessonBlock => ({
  kind: "code",
  language,
  caption,
  body,
});
