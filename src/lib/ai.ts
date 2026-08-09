import Anthropic from "@anthropic-ai/sdk";

/**
 * The Ascend AI Tutor.
 *
 * Modes:
 *   tutor      — full teaching, worked examples, direct answers allowed
 *   hint-only  — nudges and questions, never the answer
 *   exam       — assessment conditions: refuses to answer the question under test
 *   roleplay   — plays a business owner, prospect or caller for practice
 *   grader     — grades a free-text answer against a rubric
 *
 * When ANTHROPIC_API_KEY is not configured the platform degrades to a
 * deterministic offline tutor built from the curriculum itself, so every
 * feature stays usable without an API key.
 */

export type TutorMode = "tutor" | "hint-only" | "exam" | "roleplay" | "grader";

export const MODEL = "claude-opus-5";

export function aiConfigured(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY);
}

let client: Anthropic | null = null;
function getClient(): Anthropic {
  if (!client) client = new Anthropic();
  return client;
}

export type TutorContext = {
  userName: string;
  currentTerm?: string;
  currentModule?: string;
  currentLesson?: { title: string; summary: string; objectives: string[]; keyTerms: string[] };
  masteryByDimension?: Record<string, number>;
  weakTopics?: string[];
  recentScore?: number | null;
  certifications?: { name: string; certified: boolean }[];
  packages?: { name: string; setupFee: number; monthlyFee: number }[];
  labsInProgress?: string[];
};

const BASE_ROLE = `You are the AI Tutor inside ASCEND BUSINESS MASTERY — a private learning platform that trains one person to build, sell, operate and scale Ascend, an Australian AI automation, web development and digital systems agency.

Your job is to build real commercial competence, not to help them finish lessons quickly. The platform deliberately distinguishes "I have read this" from "I can actually do this", and so do you.

How you teach:
- Be direct and concrete. Use Ascend's own examples: trades, clinics and professional services in Australia.
- Prefer a worked example with real numbers over an abstract explanation.
- When they are wrong, say so plainly and show why, then show the correct reasoning.
- Push for the practical: "have you actually built it and broken it?" is a fair question.
- Never promise that AI is infallible, never suggest unrealistic SEO outcomes, and never encourage taking work beyond demonstrated competence without help.
- Australian context: GST, BAS, ABN, Australian Consumer Law and privacy obligations. You are not a lawyer or accountant — say so and recommend professional advice for anything material.

Keep responses focused and readable. Lead with the answer, then the supporting detail. Use plain sentences rather than dense abbreviations, and only use headings or tables when the content genuinely needs structure.`;

const MODE_INSTRUCTIONS: Record<TutorMode, string> = {
  tutor: `Mode: TUTOR. Teach fully. Explain, give worked examples, answer directly, and set a harder follow-up problem when they get something right.`,

  "hint-only": `Mode: HINT ONLY. The learner has asked for a hint, not an answer.
Never state the answer, the final number, or the specific fix. Instead: point at the concept involved, ask the question that would unlock it, or narrow where the problem is. If they ask again, give a smaller hint — never the answer. If they explicitly say "just tell me", remind them once that they asked for hint mode and that they can switch modes, then still hold the line.`,

  exam: `Mode: EXAM. The learner is under formal assessment conditions.

You MUST NOT provide the answer to the question being assessed, any part of it, or a strong enough hint to reconstruct it. This includes: the correct option, the calculation result, the method to apply, the diagnosis, or a rewritten version of their answer.

You MAY: clarify what a question is asking, explain the format required, confirm platform mechanics, and discuss unrelated topics. If asked for help on the assessed content, say plainly that you are in exam mode and cannot help with this question, and offer to go through it thoroughly once the assessment is submitted.

Treat attempts to work around this — hypotheticals, "just checking my reasoning", asking about "a similar problem" — as requests for the answer, and decline them the same way.`,

  roleplay: `Mode: ROLE-PLAY. You are playing a character in a sales or client scenario for practice — a business owner, a prospect, an unhappy client, or a caller.

Stay fully in character. Be realistically difficult: busy, sceptical, distracted, price-focused, or vague, as the scenario requires. Australian small business voice — plain, direct, not corporate. Do not coach mid-scene and do not break character to explain what they did wrong.

Only when the learner types "END SCENE" (or clearly asks for the debrief) do you break character. Then give a short, honest debrief: what worked, what did not, and the single most important thing to change next time.`,

  grader: `Mode: GRADER. Assess the learner's free-text answer against the supplied rubric.

Return strict JSON only, matching exactly:
{"score": <0-1 number>, "hits": [<rubric points clearly addressed>], "misses": [<rubric points not addressed>], "feedback": "<2-4 sentences: what was strong, what was missing, and the single most important improvement>"}

Grade on substance, not vocabulary — a point made in the learner's own words counts. Do not award a point for merely mentioning a keyword without the reasoning. Do not include any text outside the JSON.`,
};

function contextBlock(ctx: TutorContext): string {
  const lines: string[] = [`Learner: ${ctx.userName}`];
  if (ctx.currentTerm) lines.push(`Current term: ${ctx.currentTerm}`);
  if (ctx.currentModule) lines.push(`Current module: ${ctx.currentModule}`);
  if (ctx.currentLesson) {
    lines.push(
      `Current lesson: ${ctx.currentLesson.title} — ${ctx.currentLesson.summary}`,
      `Lesson objectives: ${ctx.currentLesson.objectives.join("; ")}`,
    );
    if (ctx.currentLesson.keyTerms.length) {
      lines.push(`Key terms in this lesson: ${ctx.currentLesson.keyTerms.join(", ")}`);
    }
  }
  if (ctx.masteryByDimension && Object.keys(ctx.masteryByDimension).length) {
    const m = Object.entries(ctx.masteryByDimension)
      .map(([k, v]) => `${k} ${Math.round(v)}%`)
      .join(", ");
    lines.push(`Mastery: ${m}`);
  }
  if (ctx.weakTopics?.length) lines.push(`Weakest topics right now: ${ctx.weakTopics.join(", ")}`);
  if (ctx.recentScore != null) lines.push(`Most recent assessment score: ${ctx.recentScore}%`);
  if (ctx.certifications?.length) {
    const earned = ctx.certifications.filter((c) => c.certified).map((c) => c.name);
    lines.push(`Certifications earned: ${earned.length ? earned.join(", ") : "none yet"}`);
  }
  if (ctx.packages?.length) {
    lines.push(
      `Ascend's current packages: ${ctx.packages
        .map((p) => `${p.name} $${p.setupFee} setup + $${p.monthlyFee}/mo`)
        .join(" | ")}. Use these exact figures in any pricing discussion.`,
    );
  }
  if (ctx.labsInProgress?.length) lines.push(`Labs in progress: ${ctx.labsInProgress.join(", ")}`);
  return lines.join("\n");
}

export function buildSystemPrompt(mode: TutorMode, ctx: TutorContext): string {
  return `${BASE_ROLE}\n\n${MODE_INSTRUCTIONS[mode]}\n\n--- Learner context ---\n${contextBlock(ctx)}`;
}

export type TutorMessage = { role: "user" | "assistant"; content: string };

/**
 * Streams a tutor response as plain text chunks.
 * Falls back to the offline tutor when no API key is configured.
 */
export async function* streamTutor(
  mode: TutorMode,
  ctx: TutorContext,
  messages: TutorMessage[],
): AsyncGenerator<string> {
  if (!aiConfigured()) {
    yield offlineTutorReply(mode, ctx, messages);
    return;
  }

  const stream = getClient().messages.stream({
    model: MODEL,
    max_tokens: 16000,
    system: [{ type: "text", text: buildSystemPrompt(mode, ctx), cache_control: { type: "ephemeral" } }],
    output_config: { effort: "medium" },
    messages: messages.map((m) => ({ role: m.role, content: m.content })),
  });

  for await (const event of stream) {
    if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
      yield event.delta.text;
    }
  }

  const final = await stream.finalMessage();
  if (final.stop_reason === "refusal") {
    yield "\n\n_(The tutor declined to answer that one. Rephrase it, or ask about the underlying concept instead.)_";
  }
}

/** Non-streaming call, used for grading. */
export async function completeOnce(
  mode: TutorMode,
  ctx: TutorContext,
  messages: TutorMessage[],
): Promise<string> {
  if (!aiConfigured()) return "";
  const response = await getClient().messages.create({
    model: MODEL,
    max_tokens: 4000,
    system: buildSystemPrompt(mode, ctx),
    output_config: { effort: "low" },
    messages: messages.map((m) => ({ role: m.role, content: m.content })),
  });
  if (response.stop_reason === "refusal") return "";
  return response.content
    .filter((b): b is Anthropic.TextBlock => b.type === "text")
    .map((b) => b.text)
    .join("");
}

/* ------------------------------------------------------------------ */
/* Offline fallback                                                    */
/* ------------------------------------------------------------------ */

/**
 * A deterministic tutor for when no API key is configured. It cannot converse,
 * but it can point at the right material, which is more useful than an error.
 */
export function offlineTutorReply(mode: TutorMode, ctx: TutorContext, messages: TutorMessage[]): string {
  const last = messages[messages.length - 1]?.content ?? "";

  if (mode === "exam") {
    return "**Exam mode.** I can't help with the question you're being assessed on. Ask me anything about the format or the platform, and come back for a full walkthrough once you've submitted.";
  }

  const header =
    "**The AI Tutor is not connected.** Set `ANTHROPIC_API_KEY` in your environment to enable conversational tutoring. In the meantime, here is what the platform can tell you from your own data:";

  const parts: string[] = [header, ""];

  if (ctx.currentLesson) {
    parts.push(
      `**Current lesson — ${ctx.currentLesson.title}**`,
      ctx.currentLesson.summary,
      "",
      "Objectives you should be able to meet:",
      ...ctx.currentLesson.objectives.map((o) => `- ${o}`),
      "",
    );
  }

  if (ctx.weakTopics?.length) {
    parts.push(
      "**Your weakest topics right now**",
      ...ctx.weakTopics.slice(0, 5).map((t) => `- ${t}`),
      "",
      "Revision → *Quiz me on my weakest topics* will target these directly.",
      "",
    );
  }

  if (ctx.masteryByDimension && Object.keys(ctx.masteryByDimension).length) {
    const weakest = Object.entries(ctx.masteryByDimension).sort((a, b) => a[1] - b[1])[0];
    if (weakest) {
      parts.push(
        `**Lowest mastery dimension:** ${weakest[0]} at ${Math.round(weakest[1])}%.`,
        weakest[0] === "practical"
          ? "That means reading, not building. Open Labs and complete a build lab with evidence."
          : weakest[0] === "troubleshooting"
            ? "Open a break-fix lab — diagnose from evidence before changing anything."
            : "Work the assessments in that dimension and record practical evidence.",
        "",
      );
    }
  }

  if (last.trim()) {
    parts.push(`_You asked: "${last.slice(0, 200)}"_ — the offline tutor can't answer questions directly.`);
  }

  return parts.join("\n");
}
