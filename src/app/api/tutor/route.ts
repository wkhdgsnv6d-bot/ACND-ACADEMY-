import { and, eq } from "drizzle-orm";

import { db, lessons, lessonTopics, modules, terms, topics } from "@/db";
import { getCurrentUser } from "@/lib/auth";
import { streamTutor, type TutorContext, type TutorMessage, type TutorMode } from "@/lib/ai";
import { getCertificationStatuses } from "@/lib/gates";
import { getMasteryByDimension, getPackages, getRecentAttempts, getWeakTopics } from "@/lib/queries";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MODES: TutorMode[] = ["tutor", "hint-only", "exam", "roleplay"];

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return new Response("Unauthorised", { status: 401 });

  let body: { mode?: string; lessonSlug?: string; messages?: TutorMessage[] };
  try {
    body = await request.json();
  } catch {
    return new Response("Invalid JSON", { status: 400 });
  }

  const mode: TutorMode = MODES.includes(body.mode as TutorMode) ? (body.mode as TutorMode) : "tutor";
  const messages = (body.messages ?? [])
    .filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .slice(-24)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 12000) }));

  if (messages.length === 0) return new Response("No messages", { status: 400 });

  /* ---------------------- assemble the tutor's context ---------------------- */

  const [mastery, weak, attempts, certs, packages] = await Promise.all([
    getMasteryByDimension(user.id),
    getWeakTopics(user.id, 6),
    getRecentAttempts(user.id, 1),
    getCertificationStatuses(user.id),
    getPackages(),
  ]);

  let currentLesson: TutorContext["currentLesson"];
  let currentModule: string | undefined;
  let currentTerm: string | undefined;

  if (body.lessonSlug) {
    const rows = await db
      .select({
        lesson: lessons,
        moduleTitle: modules.title,
        termTitle: terms.title,
      })
      .from(lessons)
      .innerJoin(modules, eq(modules.id, lessons.moduleId))
      .innerJoin(terms, eq(terms.id, modules.termId))
      .where(eq(lessons.slug, body.lessonSlug))
      .limit(1);

    const row = rows[0];
    if (row) {
      const topicRows = await db
        .select({ title: topics.title })
        .from(lessonTopics)
        .innerJoin(topics, eq(topics.id, lessonTopics.topicId))
        .where(eq(lessonTopics.lessonId, row.lesson.id));

      currentLesson = {
        title: row.lesson.title,
        summary: row.lesson.summary,
        objectives: row.lesson.objectives ?? [],
        keyTerms: (row.lesson.keyTerms ?? []).map((k) => k.term).concat(topicRows.map((t) => t.title)),
      };
      currentModule = row.moduleTitle;
      currentTerm = row.termTitle;
    }
  }

  const recent = attempts[0];
  const context: TutorContext = {
    userName: user.name,
    currentTerm,
    currentModule,
    currentLesson,
    masteryByDimension: mastery as Record<string, number>,
    weakTopics: weak.map((w) => w.title),
    recentScore: recent && recent.total > 0 ? Math.round((recent.score / recent.total) * 100) : null,
    certifications: certs.map((c) => ({ name: c.name, certified: c.certified })),
    packages: packages.map((p) => ({ name: p.name, setupFee: p.setupFee, monthlyFee: p.monthlyFee })),
  };

  /* ------------------------------- stream ------------------------------- */

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      try {
        for await (const chunk of streamTutor(mode, context, messages)) {
          controller.enqueue(encoder.encode(chunk));
        }
      } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown error";
        controller.enqueue(encoder.encode(`\n\n_Tutor error: ${message}_`));
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Accel-Buffering": "no",
    },
  });
}
