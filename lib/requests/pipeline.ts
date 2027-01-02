import { REQUEST_STATUSES, isClockRunning, type RequestStatus } from "./constants";

/** Stages shown on dashboards, in order. */
export const PIPELINE_STAGES = REQUEST_STATUSES.filter((s) => s.key !== "cancelled");

export type PipelineSummary = {
  counts: Record<RequestStatus, number>;
  /** Due dates ("YYYY-MM-DD") of projects on the clock, so the browser can count past due in its own time zone. */
  dueDates: string[];
};

/**
 * Project counts by stage. Archived projects only count as Completed, so "Archive closed" doesn't
 * reset that number. Past due follows the board's rule: on hold and closed projects aren't on the clock.
 */
export function summarizePipeline(
  projects: { status: RequestStatus; dueDate: string | null; archivedAt: string | null }[],
): PipelineSummary {
  const counts = Object.fromEntries(REQUEST_STATUSES.map((s) => [s.key, 0])) as PipelineSummary["counts"];
  const dueDates: string[] = [];
  for (const { status, dueDate, archivedAt } of projects) {
    if (archivedAt && status !== "completed") continue;
    counts[status] += 1;
    if (dueDate && isClockRunning(status)) dueDates.push(dueDate);
  }
  return { counts, dueDates };
}

/** Null until the browser's date is known (see useToday). */
export function countPastDue({ dueDates }: PipelineSummary, today: string | null) {
  return today ? dueDates.filter((due) => due < today).length : null;
}
