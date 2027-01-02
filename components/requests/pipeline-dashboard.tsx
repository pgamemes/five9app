"use client";

import { REQUEST_STATUSES } from "@/lib/requests/constants";
import type { CurrentUserInfo, RequestItem } from "@/lib/requests/types";
import { STATUS_DOT, dueState, useToday } from "./ui";

/**
 * A board's project counts by stage, plus how many are past due. Admins see every
 * project on the board; everyone else sees the ones assigned to them. Completed also
 * counts archived projects, so "Archive closed" doesn't reset it. Past due follows the
 * board's own rule: on hold and closed projects aren't on the clock.
 */
export function PipelineDashboard({ requests, currentUser }: { requests: RequestItem[]; currentUser: CurrentUserInfo }) {
  const today = useToday();
  const projects = currentUser.isAdmin ? requests : requests.filter((r) => r.assigneeIds.includes(currentUser.id));
  const active = projects.filter((r) => !r.archivedAt);
  const stages = REQUEST_STATUSES.filter((s) => s.key !== "cancelled").map((status) => ({
    ...status,
    count: (status.key === "completed" ? projects : active).filter((r) => r.status === status.key).length,
  }));
  const pastDue = today ? active.filter((r) => dueState(r, today) === "overdue").length : null;

  return (
    <section aria-labelledby="pipeline-title" className="mb-5">
      <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-3">
        <h2 className="text-lg font-bold text-white" id="pipeline-title">Project pipeline</h2>
        <p className="text-xs text-muted">{currentUser.isAdmin ? "All projects on this board" : "Projects assigned to you"}</p>
      </div>
      <dl className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {stages.map((stage) => (
          <div className="card flex flex-col justify-between gap-1 px-4 py-3" key={stage.key}>
            <dt className="flex items-center gap-2 text-xs font-semibold text-muted">
              <span aria-hidden="true" className={`h-2 w-2 shrink-0 rounded-full ${STATUS_DOT[stage.key]}`} />
              {stage.name}
            </dt>
            <dd className="text-3xl font-black tabular-nums text-white">{stage.count}</dd>
          </div>
        ))}
        <div className={`card flex flex-col justify-between gap-1 px-4 py-3 ${pastDue ? "!border-brand" : ""}`}>
          <dt className={`text-xs font-semibold ${pastDue ? "text-brand" : "text-muted"}`}>Past due</dt>
          <dd className={`text-3xl font-black tabular-nums ${pastDue ? "text-brand" : "text-white"}`}>{pastDue ?? "–"}</dd>
        </div>
      </dl>
    </section>
  );
}
