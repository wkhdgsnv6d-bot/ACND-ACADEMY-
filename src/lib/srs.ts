/**
 * Spaced repetition.
 *
 * Interval ladder from the Ascend spec: same day -> 1 -> 3 -> 7 -> 14 -> 30 -> 60 -> 90 days.
 * Grades are Again / Hard / Good / Easy. Wrong answers shorten the interval; the
 * ease factor nudges the ladder so genuinely hard cards come back sooner even
 * once they have climbed a few rungs.
 */

export const LADDER = [0, 1, 3, 7, 14, 30, 60, 90] as const;
export type Grade = "again" | "hard" | "good" | "easy";

export const GRADE_LABELS: Record<Grade, string> = {
  again: "Again",
  hard: "Hard",
  good: "Good",
  easy: "Easy",
};

export type CardState = {
  stage: number;
  ease: number;
  reps: number;
  lapses: number;
};

export type CardUpdate = CardState & {
  intervalDays: number;
  /** Unix seconds. */
  dueAt: number;
  lastGrade: Grade;
};

const MIN_EASE = 1.3;
const MAX_EASE = 2.8;

function clampEase(v: number) {
  return Math.min(MAX_EASE, Math.max(MIN_EASE, Number(v.toFixed(2))));
}

/** Same-day re-show, in fractions of a day. */
const AGAIN_DELAY_DAYS = 10 / (60 * 24); // 10 minutes
const HARD_FIRST_DELAY_DAYS = 1;

export function scheduleNext(state: CardState, grade: Grade, nowSeconds = Math.floor(Date.now() / 1000)): CardUpdate {
  let { stage, ease, reps, lapses } = state;
  reps += 1;

  switch (grade) {
    case "again":
      // Drop to the bottom of the ladder and come back the same session.
      lapses += 1;
      stage = 0;
      ease = clampEase(ease - 0.2);
      return {
        stage,
        ease,
        reps,
        lapses,
        intervalDays: AGAIN_DELAY_DAYS,
        dueAt: nowSeconds + Math.round(AGAIN_DELAY_DAYS * 86400),
        lastGrade: grade,
      };

    case "hard":
      // Stay put (or step back one rung) and shorten the interval.
      ease = clampEase(ease - 0.15);
      stage = Math.max(0, stage - (stage >= 3 ? 1 : 0));
      break;

    case "good":
      ease = clampEase(ease + 0.0);
      stage = Math.min(LADDER.length - 1, stage + 1);
      break;

    case "easy":
      ease = clampEase(ease + 0.15);
      stage = Math.min(LADDER.length - 1, stage + 2);
      break;
  }

  const base = LADDER[stage];
  const easeMultiplier = grade === "hard" ? 1 : ease / 2.5;
  let intervalDays = base === 0 ? HARD_FIRST_DELAY_DAYS : base * easeMultiplier;
  intervalDays = Math.max(HARD_FIRST_DELAY_DAYS, Math.round(intervalDays * 10) / 10);

  return {
    stage,
    ease,
    reps,
    lapses,
    intervalDays,
    dueAt: nowSeconds + Math.round(intervalDays * 86400),
    lastGrade: grade,
  };
}

/** A brand-new card is due immediately (same-day first exposure). */
export function initialState(nowSeconds = Math.floor(Date.now() / 1000)) {
  return {
    stage: 0,
    ease: 2.5,
    reps: 0,
    lapses: 0,
    intervalDays: 0,
    dueAt: nowSeconds,
  };
}

export function describeInterval(days: number): string {
  if (days < 1) return `${Math.round(days * 24 * 60)} min`;
  if (days === 1) return "1 day";
  if (days < 30) return `${Math.round(days)} days`;
  if (days < 365) return `${Math.round(days / 30)} mo`;
  return `${(days / 365).toFixed(1)} yr`;
}

/** What each button will do, for the review UI. */
export function previewGrades(state: CardState): Record<Grade, string> {
  const now = Math.floor(Date.now() / 1000);
  return {
    again: describeInterval(scheduleNext(state, "again", now).intervalDays),
    hard: describeInterval(scheduleNext(state, "hard", now).intervalDays),
    good: describeInterval(scheduleNext(state, "good", now).intervalDays),
    easy: describeInterval(scheduleNext(state, "easy", now).intervalDays),
  };
}
