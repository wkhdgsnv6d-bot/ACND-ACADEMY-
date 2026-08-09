"use client";

import Link from "next/link";
import { useEffect, useState, useTransition } from "react";

import { reviewCard, suspendCard } from "@/lib/actions";
import { previewGrades, type Grade } from "@/lib/srs";
import type { DueCard } from "@/lib/queries";

const GRADES: { grade: Grade; label: string; hint: string; tone: string; key: string }[] = [
  { grade: "again", label: "Again", hint: "Didn't know it", tone: "danger", key: "1" },
  { grade: "hard", label: "Hard", hint: "Recalled with effort", tone: "warn", key: "2" },
  { grade: "good", label: "Good", hint: "Recalled correctly", tone: "ok", key: "3" },
  { grade: "easy", label: "Easy", hint: "Instant", tone: "good", key: "4" },
];

export function ReviewSession({ cards }: { cards: DueCard[] }) {
  const [queue, setQueue] = useState(cards);
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [reviewed, setReviewed] = useState(0);
  const [lapses, setLapses] = useState(0);
  const [, start] = useTransition();

  const card = queue[index];

  const grade = (g: Grade) => {
    if (!card) return;
    if (g === "again") setLapses((n) => n + 1);
    setReviewed((n) => n + 1);
    start(async () => {
      await reviewCard(card.scheduleId, g);
    });
    // An "again" card returns to the back of this session's queue.
    if (g === "again") {
      setQueue((q) => [...q.slice(0, index), ...q.slice(index + 1), q[index]]);
    } else {
      setQueue((q) => [...q.slice(0, index), ...q.slice(index + 1)]);
    }
    setIndex((i) => (g === "again" ? i : Math.min(i, Math.max(0, queue.length - 2))));
    setRevealed(false);
  };

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.target instanceof HTMLElement && ["INPUT", "TEXTAREA"].includes(e.target.tagName)) return;
      if (!revealed && (e.key === " " || e.key === "Enter")) {
        e.preventDefault();
        setRevealed(true);
        return;
      }
      if (revealed) {
        const hit = GRADES.find((g) => g.key === e.key);
        if (hit) {
          e.preventDefault();
          grade(hit.grade);
        }
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [revealed, card, index, queue]);

  if (!card) {
    return (
      <div className="card card-pad text-center">
        <p className="text-lg font-semibold">Queue clear</p>
        <p className="lede mx-auto mt-2 max-w-md text-sm">
          {reviewed > 0
            ? `${reviewed} card${reviewed === 1 ? "" : "s"} reviewed${lapses > 0 ? `, ${lapses} lapsed and rescheduled sooner` : ""}. Intervals extend as recall holds — and shorten the moment it doesn't.`
            : "Nothing is due right now. Cards enter the queue when you mark a lesson as read."}
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <Link href="/revision" className="btn">
            Revision dashboard
          </Link>
          <Link href="/today" className="btn btn-primary">
            Today&apos;s session
          </Link>
        </div>
      </div>
    );
  }

  const preview = previewGrades({ stage: card.stage, ease: card.ease, reps: card.reps, lapses: card.lapses });

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="muted num">{queue.length} remaining</span>
        <span className="muted num">
          {reviewed} reviewed · rep {card.reps + 1}
          {card.lapses > 0 ? ` · ${card.lapses} lapse${card.lapses === 1 ? "" : "s"}` : ""}
        </span>
      </div>

      <div className="card card-pad min-h-[16rem]">
        {card.topicTitle ? <p className="eyebrow mb-3">{card.topicTitle}</p> : null}
        <p className="text-lg font-medium leading-relaxed">{card.front}</p>

        {revealed ? (
          <>
            <hr className="divider my-5" />
            <p className="lede text-[0.95rem] leading-relaxed">{card.back}</p>
            {card.lessonSlug ? (
              <p className="muted mt-4 text-xs">
                From lesson: <span className="font-medium">{card.lessonSlug}</span>
              </p>
            ) : null}
          </>
        ) : (
          <>
            {card.hint ? <p className="muted mt-4 text-sm">Hint: {card.hint}</p> : null}
            <button type="button" className="btn btn-primary mt-6" onClick={() => setRevealed(true)}>
              Show answer <span className="muted ml-1 text-xs">(space)</span>
            </button>
          </>
        )}
      </div>

      {revealed ? (
        <div className="mt-4">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {GRADES.map((g) => (
              <button
                key={g.grade}
                type="button"
                onClick={() => grade(g.grade)}
                className="card card-pad card-hover text-center"
              >
                <span className={`badge badge-${g.tone}`}>{g.label}</span>
                <span className="muted mt-2 block text-[0.7rem]">{g.hint}</span>
                <span className="num mt-1 block text-xs font-medium">{preview[g.grade]}</span>
                <span className="muted mt-0.5 block text-[0.65rem]">key {g.key}</span>
              </button>
            ))}
          </div>
          <div className="mt-3 flex justify-between">
            <p className="muted text-xs">Stage {card.stage} on the interval ladder</p>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                start(async () => {
                  await suspendCard(card.scheduleId);
                });
                setQueue((q) => q.filter((_, i) => i !== index));
                setRevealed(false);
              }}
            >
              Suspend card
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
