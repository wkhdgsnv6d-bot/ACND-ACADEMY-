import { TutorChat } from "@/components/TutorChat";
import { PageHeader } from "@/components/ui";
import { aiConfigured } from "@/lib/ai";
import { requireUser } from "@/lib/auth";
import { getLessonBySlug } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function TutorPage({
  searchParams,
}: {
  searchParams: Promise<{ lesson?: string }>;
}) {
  await requireUser();
  const { lesson } = await searchParams;
  const lessonRow = lesson ? await getLessonBySlug(lesson) : null;

  return (
    <div className="max-w-3xl">
      <PageHeader
        eyebrow="AI Tutor"
        title="Tutor"
        description="Four modes. Tutor teaches, hint-only refuses to give the answer, exam mode locks out help on the assessed content, and role-play puts a difficult prospect in front of you."
      />
      <TutorChat
        lessonSlug={lessonRow?.slug}
        lessonTitle={lessonRow?.title}
        configured={aiConfigured()}
      />
    </div>
  );
}
