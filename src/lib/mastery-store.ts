import { and, eq, inArray } from "drizzle-orm";

import { db } from "@/db";
import * as s from "@/db/schema";
import type { Dimension } from "@/db/schema";
import { updateMastery } from "./mastery";

/**
 * Recording mastery.
 *
 * Evidence lands on a topic, then propagates to every skill that topic feeds.
 * Skills therefore accumulate evidence from many topics — which is the point of
 * the knowledge graph: API authentication practised inside an n8n lab also
 * raises the API authentication skill that CRM, Voice AI and payments depend on.
 */

const now = () => Math.floor(Date.now() / 1000);

export async function recordTopicMastery(
  userId: number,
  topicId: number,
  dimension: Dimension,
  observed: number,
  weight = 1,
): Promise<void> {
  await upsertMastery({ userId, topicId, skillId: null, dimension, observed, weight });

  const skillRows = await db
    .select({ skillId: s.topicSkills.skillId })
    .from(s.topicSkills)
    .where(eq(s.topicSkills.topicId, topicId));

  for (const row of skillRows) {
    // Skill evidence is indirect, so it carries less weight than the topic itself.
    await upsertMastery({
      userId,
      topicId: null,
      skillId: row.skillId,
      dimension,
      observed,
      weight: weight * 0.75,
    });
  }
}

export async function recordSkillMastery(
  userId: number,
  skillSlugs: string[],
  dimension: Dimension,
  observed: number,
  weight = 1,
): Promise<void> {
  if (skillSlugs.length === 0) return;
  const skills = await db.select().from(s.skills).where(inArray(s.skills.slug, skillSlugs));
  for (const skill of skills) {
    await upsertMastery({ userId, topicId: null, skillId: skill.id, dimension, observed, weight });
  }
}

/** Record evidence against every topic a lesson teaches. */
export async function recordLessonMastery(
  userId: number,
  lessonId: number,
  dimension: Dimension,
  observed: number,
  weight = 1,
): Promise<void> {
  const topics = await db
    .select({ topicId: s.lessonTopics.topicId })
    .from(s.lessonTopics)
    .where(eq(s.lessonTopics.lessonId, lessonId));
  for (const t of topics) {
    await recordTopicMastery(userId, t.topicId, dimension, observed, weight);
  }
}

/** Record evidence against every topic a module's lessons teach. */
export async function recordModuleMastery(
  userId: number,
  moduleId: number,
  dimension: Dimension,
  observed: number,
  weight = 1,
): Promise<void> {
  const rows = await db
    .select({ topicId: s.lessonTopics.topicId })
    .from(s.lessonTopics)
    .innerJoin(s.lessons, eq(s.lessons.id, s.lessonTopics.lessonId))
    .where(eq(s.lessons.moduleId, moduleId));
  const unique = [...new Set(rows.map((r) => r.topicId))];
  for (const topicId of unique) {
    await recordTopicMastery(userId, topicId, dimension, observed, weight);
  }
}

async function upsertMastery(input: {
  userId: number;
  topicId: number | null;
  skillId: number | null;
  dimension: Dimension;
  observed: number;
  weight: number;
}): Promise<void> {
  const { userId, topicId, skillId, dimension, observed, weight } = input;

  const where = topicId
    ? and(
        eq(s.masteryScores.userId, userId),
        eq(s.masteryScores.topicId, topicId),
        eq(s.masteryScores.dimension, dimension),
      )
    : and(
        eq(s.masteryScores.userId, userId),
        eq(s.masteryScores.skillId, skillId!),
        eq(s.masteryScores.dimension, dimension),
      );

  const existing = await db.select().from(s.masteryScores).where(where).limit(1);
  const updated = updateMastery(
    existing[0] ? { score: existing[0].score, samples: existing[0].samples } : null,
    observed,
    weight,
  );

  if (existing[0]) {
    await db
      .update(s.masteryScores)
      .set({ score: updated.score, samples: updated.samples, lastEvidenceAt: now(), updatedAt: now() })
      .where(eq(s.masteryScores.id, existing[0].id));
  } else {
    await db.insert(s.masteryScores).values({
      userId,
      topicId,
      skillId,
      dimension,
      score: updated.score,
      samples: updated.samples,
      lastEvidenceAt: now(),
      updatedAt: now(),
    });
  }
}
