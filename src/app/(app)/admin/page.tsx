import Link from "next/link";
import { asc, eq } from "drizzle-orm";

import { db, flashcards, lessons, modules, questions, terms } from "@/db";
import { Grid, PageHeader, Pill, Section, Stat } from "@/components/ui";
import { requireUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ module?: string }>;
}) {
  await requireUser();
  const { module: moduleSlug } = await searchParams;

  const allModules = await db
    .select({
      module: modules,
      termNumber: terms.number,
      termTitle: terms.title,
    })
    .from(modules)
    .innerJoin(terms, eq(terms.id, modules.termId))
    .orderBy(asc(terms.orderIndex), asc(modules.orderIndex));

  const selected = moduleSlug ? allModules.find((m) => m.module.slug === moduleSlug) : null;

  const [lessonRows, questionCount, cardCount] = await Promise.all([
    selected
      ? db.select().from(lessons).where(eq(lessons.moduleId, selected.module.id)).orderBy(asc(lessons.orderIndex))
      : Promise.resolve([]),
    db.$count(questions),
    db.$count(flashcards),
  ]);

  const lessonCount = await db.$count(lessons);

  return (
    <>
      <PageHeader
        eyebrow="Content admin"
        title="Curriculum management"
        description="Course content lives in the database, not in UI components. Lessons, questions and flashcards can all be edited here; edited rows are protected from being overwritten when the seed content is updated."
      />

      <Section>
        <Grid cols={4}>
          <Stat label="Terms" value={4} />
          <Stat label="Modules" value={allModules.length} />
          <Stat label="Lessons" value={lessonCount} />
          <Stat label="Questions / cards" value={`${questionCount} / ${cardCount}`} />
        </Grid>
      </Section>

      <Section title="Modules" description="Pick a module to edit its lessons, questions and flashcards.">
        <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-3">
          {allModules.map(({ module: mod, termNumber }) => (
            <Link
              key={mod.slug}
              href={`/admin?module=${mod.slug}`}
              className={`card card-pad card-hover block no-underline ${
                selected?.module.slug === mod.slug ? "border-[var(--accent)]" : ""
              }`}
            >
              <p className="eyebrow">
                T{termNumber} · M{mod.number}
              </p>
              <p className="mt-1 text-sm font-medium">{mod.title}</p>
            </Link>
          ))}
        </div>
      </Section>

      {selected ? (
        <Section
          title={`${selected.module.title} — lessons`}
          description={`Term ${selected.termNumber}. Editing a lesson marks it as user-edited so a future content update will not overwrite your changes.`}
        >
          <div className="space-y-2">
            {lessonRows.map((lesson) => (
              <Link
                key={lesson.id}
                href={`/admin/lesson/${lesson.slug}`}
                className="card card-pad card-hover block no-underline"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="mb-1 flex flex-wrap items-center gap-2">
                      <span className="muted num text-xs">{lesson.number}.</span>
                      <p className="font-medium">{lesson.title}</p>
                      {lesson.editedByUser ? <Pill tone="accent">edited</Pill> : null}
                    </div>
                    <p className="lede text-sm">{lesson.summary}</p>
                  </div>
                  <span className="muted num shrink-0 text-xs">{lesson.estimatedMinutes}m</span>
                </div>
              </Link>
            ))}
          </div>
        </Section>
      ) : null}

      <Section title="How content management works">
        <div className="callout callout-note">
          <p className="text-sm">
            The curriculum is authored as structured data under <code>src/content/</code> and seeded into the
            database on first run. After seeding, the database is the source of truth — so lessons can be edited,
            questions added, software entries changed and pricing updated without touching code. Re-running the
            seed updates unedited rows and leaves anything you have edited alone.
          </p>
        </div>
      </Section>
    </>
  );
}
