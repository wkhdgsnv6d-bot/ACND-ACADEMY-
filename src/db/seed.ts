import { eq, sql } from "drizzle-orm";

import { db } from "./index";
import * as s from "./schema";
import {
  APP_CONFIG_DEFAULTS,
  CERTIFICATIONS,
  GATES,
  LABS,
  PACKAGES,
  PROJECTS,
  SCENARIOS,
  SKILLS,
  SKILL_EDGES,
  TERMS,
  TOOLS,
  TOPICS,
} from "@/content";

/**
 * Seeds curriculum content into the database.
 *
 * The database is the source of truth after seeding, so the admin CMS can edit
 * anything. Rows the user has edited (`editedByUser = true`) are never
 * overwritten unless `force` is passed.
 */

function humanise(slug: string) {
  return slug.replace(/-/g, " ").replace(/^\w/, (c) => c.toUpperCase());
}

export type SeedResult = Record<string, number>;

export async function seed(opts: { force?: boolean } = {}): Promise<SeedResult> {
  const force = opts.force ?? false;
  const counts: SeedResult = {};
  const bump = (k: string, n = 1) => (counts[k] = (counts[k] ?? 0) + n);

  /* ---------------------------------------------------------------- */
  /* Skills, topics, graph                                             */
  /* ---------------------------------------------------------------- */

  const skillId = new Map<string, number>();
  for (const skill of SKILLS) {
    const row = await upsert(
      s.skills,
      s.skills.slug,
      skill.slug,
      { slug: skill.slug, title: skill.title, description: skill.description, category: skill.category },
      false,
      force,
    );
    skillId.set(skill.slug, row);
    bump("skills");
  }

  for (const edge of SKILL_EDGES) {
    const from = skillId.get(edge.from);
    const to = skillId.get(edge.to);
    if (!from || !to) continue;
    await db
      .insert(s.skillEdges)
      .values({ fromSkillId: from, toSkillId: to, label: edge.label ?? "contributes to", weight: edge.weight ?? 1 })
      .onConflictDoNothing();
    bump("skillEdges");
  }

  const topicId = new Map<string, number>();
  const ensureTopic = async (slug: string, title?: string, description?: string) => {
    if (topicId.has(slug)) return topicId.get(slug)!;
    const id = await upsert(
      s.topics,
      s.topics.slug,
      slug,
      { slug, title: title ?? humanise(slug), description: description ?? "" },
      false,
      force,
    );
    topicId.set(slug, id);
    bump("topics");
    return id;
  };

  for (const topic of TOPICS) {
    const id = await ensureTopic(topic.slug, topic.title, topic.description);
    for (const sk of topic.skills) {
      const sid = skillId.get(sk);
      if (!sid) continue;
      await db.insert(s.topicSkills).values({ topicId: id, skillId: sid }).onConflictDoNothing();
    }
  }

  /* ---------------------------------------------------------------- */
  /* Software tools                                                    */
  /* ---------------------------------------------------------------- */

  const toolId = new Map<string, number>();
  for (const [i, tool] of TOOLS.entries()) {
    const id = await upsert(
      s.softwareTools,
      s.softwareTools.slug,
      tool.slug,
      {
        slug: tool.slug,
        name: tool.name,
        tier: tool.tier,
        category: tool.category,
        tagline: tool.tagline,
        whyAscendUses: tool.whyAscendUses,
        whatToLearn: tool.whatToLearn,
        underlyingConcepts: tool.underlyingConcepts,
        commonProblems: tool.commonProblems,
        integrations: tool.integrations,
        alternatives: tool.alternatives,
        costNotes: tool.costNotes ?? "",
        lockInNotes: tool.lockInNotes ?? "",
        docsUrl: tool.docsUrl ?? null,
        orderIndex: i,
      },
      true,
      force,
    );
    toolId.set(tool.slug, id);
    bump("tools");
    for (const sk of tool.skills ?? []) {
      const sid = skillId.get(sk);
      if (!sid) continue;
      await db.insert(s.softwareSkills).values({ toolId: id, skillId: sid }).onConflictDoNothing();
    }
  }

  /* ---------------------------------------------------------------- */
  /* Terms → modules → lessons → questions → flashcards                */
  /* ---------------------------------------------------------------- */

  const termId = new Map<string, number>();
  const moduleId = new Map<string, number>();
  const lessonId = new Map<string, number>();

  for (const [ti, term] of TERMS.entries()) {
    const tid = await upsert(
      s.terms,
      s.terms.slug,
      term.slug,
      {
        slug: term.slug,
        number: term.number,
        title: term.title,
        subtitle: term.subtitle,
        outcome: term.outcome,
        description: term.description,
        isOptional: term.isOptional ?? false,
        unlockTriggers: term.unlockTriggers ?? [],
        award: term.award ?? "",
        orderIndex: ti,
      },
      true,
      force,
    );
    termId.set(term.slug, tid);
    bump("terms");

    for (const [mi, mod] of term.modules.entries()) {
      const mid = await upsert(
        s.modules,
        s.modules.slug,
        mod.slug,
        {
          termId: tid,
          slug: mod.slug,
          number: mod.number,
          title: mod.title,
          summary: mod.summary,
          outcome: mod.outcome ?? "",
          track: mod.track ?? "core",
          orderIndex: mi,
        },
        true,
        force,
      );
      moduleId.set(mod.slug, mid);
      bump("modules");

      for (const [li, lsn] of mod.lessons.entries()) {
        const lid = await upsert(
          s.lessons,
          s.lessons.slug,
          lsn.slug,
          {
            moduleId: mid,
            slug: lsn.slug,
            number: li + 1,
            title: lsn.title,
            summary: lsn.summary,
            estimatedMinutes: lsn.minutes ?? 25,
            objectives: lsn.objectives,
            blocks: lsn.blocks,
            keyTerms: (lsn.keyTerms ?? []).map(([term_, definition]) => ({ term: term_, definition })),
            ascendExample: lsn.ascendExample,
            workedExample: lsn.workedExample ?? "",
            commonMistakes: lsn.mistakes,
            practicalExercise: lsn.exercise,
            summaryText: lsn.summaryText,
            furtherStudy: lsn.further ?? [],
            orderIndex: li,
          },
          true,
          force,
        );
        lessonId.set(lsn.slug, lid);
        bump("lessons");

        for (const topicSlug of lsn.topics) {
          const tpid = await ensureTopic(topicSlug);
          await db.insert(s.lessonTopics).values({ lessonId: lid, topicId: tpid }).onConflictDoNothing();
        }
        for (const tl of lsn.tools ?? []) {
          const tlid = toolId.get(tl);
          if (!tlid) continue;
          await db.insert(s.softwareLessons).values({ toolId: tlid, lessonId: lid }).onConflictDoNothing();
        }

        const primaryTopic = lsn.topics[0] ? await ensureTopic(lsn.topics[0]) : null;

        for (const [ci, card] of (lsn.cards ?? []).entries()) {
          await upsert(
            s.flashcards,
            s.flashcards.slug,
            `${lsn.slug}-card-${ci + 1}`,
            {
              slug: `${lsn.slug}-card-${ci + 1}`,
              lessonId: lid,
              topicId: primaryTopic,
              front: card.front,
              back: card.back,
              hint: card.hint ?? "",
            },
            true,
            force,
          );
          bump("flashcards");
        }

        for (const q of lsn.questions ?? []) {
          const qTopic = q.topic ? await ensureTopic(q.topic) : primaryTopic;
          await upsert(
            s.questions,
            s.questions.slug,
            q.slug,
            {
              slug: q.slug,
              lessonId: lid,
              moduleId: mid,
              topicId: qTopic,
              type: q.type,
              dimension: q.dimension ?? "knowledge",
              difficulty: q.difficulty ?? 2,
              prompt: q.prompt,
              context: q.context ?? "",
              options: q.options ?? [],
              correct: (q.correct ?? null) as never,
              tolerance: q.tolerance ?? null,
              unit: q.unit ?? "",
              rubric: q.rubric ?? [],
              explanation: q.explanation,
              isKnowledgeCheck: q.knowledgeCheck ?? false,
              tags: q.tags ?? [],
            },
            true,
            force,
          );
          bump("questions");
        }
      }
    }
  }

  /* ---------------------------------------------------------------- */
  /* Labs, projects, certifications, gates, scenarios                  */
  /* ---------------------------------------------------------------- */

  for (const [i, lab] of LABS.entries()) {
    await upsert(
      s.labs,
      s.labs.slug,
      lab.slug,
      {
        slug: lab.slug,
        moduleId: moduleId.get(lab.module) ?? null,
        title: lab.title,
        kind: lab.kind ?? "build",
        dimension: lab.dimension ?? "practical",
        difficulty: lab.difficulty ?? 2,
        estimatedMinutes: lab.minutes ?? 60,
        brief: lab.brief,
        steps: lab.steps,
        deliverables: lab.deliverables,
        evidenceTypes: lab.evidenceTypes,
        breakScenarios: lab.breakScenarios ?? [],
        successCriteria: lab.successCriteria,
        toolSlugs: lab.tools ?? [],
        orderIndex: i,
      },
      true,
      force,
    );
    bump("labs");
  }

  for (const [i, p] of PROJECTS.entries()) {
    await upsert(
      s.projects,
      s.projects.slug,
      p.slug,
      {
        slug: p.slug,
        termId: termId.get(p.term) ?? null,
        title: p.title,
        kind: p.kind ?? "capstone",
        brief: p.brief,
        requirements: p.requirements,
        stages: p.stages,
        rubric: p.rubric,
        failureInjections: p.failureInjections ?? [],
        orderIndex: i,
      },
      true,
      force,
    );
    bump("projects");
  }

  for (const [i, c] of CERTIFICATIONS.entries()) {
    await upsert(
      s.certifications,
      s.certifications.slug,
      c.slug,
      {
        slug: c.slug,
        name: c.name,
        termId: termId.get(c.term) ?? null,
        summary: c.summary,
        gates: c.gates,
        moduleSlugs: c.moduleSlugs,
        skillSlugs: c.skillSlugs,
        orderIndex: i,
      },
      true,
      force,
    );
    bump("certifications");
  }

  for (const [i, g] of GATES.entries()) {
    await upsert(
      s.gates,
      s.gates.slug,
      g.slug,
      {
        slug: g.slug,
        name: g.name,
        termId: termId.get(g.term) ?? null,
        description: g.description,
        unlocks: g.unlocks,
        requirements: g.requirements,
        orderIndex: i,
      },
      true,
      force,
    );
    bump("gates");
  }

  for (const [i, sc] of SCENARIOS.entries()) {
    await upsert(
      s.simulatorScenarios,
      s.simulatorScenarios.slug,
      sc.slug,
      {
        slug: sc.slug,
        title: sc.title,
        category: sc.category,
        dimension: sc.dimension ?? "operations",
        difficulty: sc.difficulty ?? 2,
        termNumber: sc.termNumber ?? 1,
        situation: sc.situation,
        question: sc.question ?? "What do you do, and why?",
        principles: sc.principles,
        strongAnswerPoints: sc.strongAnswerPoints,
        traps: sc.traps,
        followUp: sc.followUp ?? "",
        debrief: sc.debrief,
        orderIndex: i,
      },
      true,
      force,
    );
    bump("scenarios");
  }

  /* ---------------------------------------------------------------- */
  /* Packages and config                                               */
  /* ---------------------------------------------------------------- */

  for (const [i, pkg] of PACKAGES.entries()) {
    const existing = await db.select().from(s.pricingPackages).where(eq(s.pricingPackages.slug, pkg.slug)).limit(1);
    if (existing.length === 0) {
      await db.insert(s.pricingPackages).values({ ...pkg, orderIndex: i });
      bump("packages");
    }
    // Package numbers are user-editable assumptions: never overwrite on reseed.
  }

  for (const cfg of APP_CONFIG_DEFAULTS) {
    const existing = await db.select().from(s.appConfig).where(eq(s.appConfig.key, cfg.key)).limit(1);
    if (existing.length === 0) {
      await db.insert(s.appConfig).values(cfg);
      bump("config");
    }
  }

  return counts;
}

/* ------------------------------------------------------------------ */

/**
 * Insert or update a row keyed on a unique slug column.
 * Returns the row id. Skips update when the row is user-edited.
 */
async function upsert(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  tableRef: any,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  slugCol: any,
  slugValue: string,
  values: Record<string, unknown>,
  hasEditedFlag: boolean,
  force: boolean,
): Promise<number> {
  const existing = await db.select().from(tableRef).where(eq(slugCol, slugValue)).limit(1);
  if (existing.length > 0) {
    const row = existing[0] as { id: number; editedByUser?: boolean };
    if (!hasEditedFlag || force || !row.editedByUser) {
      await db.update(tableRef).set(values).where(eq(slugCol, slugValue));
    }
    return row.id;
  }
  const inserted = await db.insert(tableRef).values(values).returning({ id: tableRef.id });
  return (inserted[0] as { id: number }).id;
}

/** Convenience for a CLI/script entry point. */
export async function seedAndReport(force = false) {
  const counts = await seed({ force });
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  return { counts, total };
}

export async function isSeeded(): Promise<boolean> {
  const rows = await db.select({ n: sql<number>`count(*)` }).from(s.lessons);
  return (rows[0]?.n ?? 0) > 0;
}
