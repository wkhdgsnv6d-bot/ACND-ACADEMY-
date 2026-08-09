"use client";

import { useTransition } from "react";

import { generateWeeklyReview } from "@/lib/actions";

export function WeeklyReviewButton() {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      className="btn btn-sm"
      disabled={pending}
      onClick={() =>
        start(async () => {
          await generateWeeklyReview();
        })
      }
    >
      {pending ? "Generating…" : "Generate this week's review"}
    </button>
  );
}
