import { MODULE_1, MODULE_2, MODULE_3 } from "./term1-foundation";
import { MODULE_4, MODULE_5, MODULE_6, MODULE_7, MODULE_8, MODULE_9 } from "./term1-technical";
import {
  MODULE_10,
  MODULE_11,
  MODULE_12,
  MODULE_13,
  MODULE_14,
  MODULE_15,
  MODULE_16,
  MODULE_17,
  MODULE_18,
} from "./term1-systems";
import { TERM_2, TERM_3, TERM_4 } from "./terms-2-4";
import type { TermSeed } from "./types";

export const TERM_1: TermSeed = {
  slug: "term-1-foundation",
  number: 1,
  title: "Foundation + Builder + Risk & Reliability",
  subtitle: "Understand Ascend, build its core services, work safely with a first client",
  outcome: "I understand Ascend, can build its core services and can safely work with an appropriate first client.",
  description:
    "Term 1 is the frozen technical and commercial core. It covers what Ascend is and who it serves, the finance and pricing that decide whether it survives, early market validation through real conversations, and then the full build stack: web fundamentals, AI-assisted development, databases, CRM, APIs, webhooks and n8n automation. It closes with the work that separates a demo from a business — AI guardrails, security, privacy, reliability, backup, incident response and knowing your limits. Market validation begins during Term 1, and passing the Technical Client Ready gate unlocks CLIENT READY.",
  award: "TECHNICAL CLIENT READY",
  modules: [
    MODULE_1,
    MODULE_2,
    MODULE_3,
    MODULE_4,
    MODULE_5,
    MODULE_6,
    MODULE_7,
    MODULE_8,
    MODULE_9,
    MODULE_10,
    MODULE_11,
    MODULE_12,
    MODULE_13,
    MODULE_14,
    MODULE_15,
    MODULE_16,
    MODULE_17,
    MODULE_18,
  ],
};

/** The four terms, in order. This structure is frozen. */
export const TERMS: TermSeed[] = [TERM_1, TERM_2, TERM_3, TERM_4];

export { SKILLS, SKILL_EDGES, TOPICS } from "./skills";
export { TOOLS } from "./software";
export { LABS, PROJECTS, CERTIFICATIONS, GATES, SCENARIOS, PACKAGES, APP_CONFIG_DEFAULTS } from "./practical";
export * from "./types";
