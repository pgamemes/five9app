"use client";

import { PIPELINE_STAGES, countPastDue, type PipelineSummary } from "@/lib/requests/pipeline";
import { STATUS_DOT, useToday } from "./ui";

/** The board dashboard's numbers in miniature, for the cards on the boards page. */
export function PipelinePreview({ summary }: { summary: PipelineSummary }) {
  const pastDue = countPastDue(summary, useToday());
  return (
    <dl className="mt-4 grid grid-cols-3 gap-x-3 gap-y-3 border-t border-line pt-4">
      {PIPELINE_STAGES.map((stage) => (
        <div className="flex flex-col-reverse" key={stage.key}>
          <dt className="flex items-center gap-1.5 whitespace-nowrap text-[0.7rem] text-muted">
            <span aria-hidden="true" className={`h-1.5 w-1.5 shrink-0 rounded-full ${STATUS_DOT[stage.key]}`} />
            {stage.name}
          </dt>
          <dd className={`text-xl font-black tabular-nums ${summary.counts[stage.key] ? "text-white" : "text-neutral-500"}`}>{summary.counts[stage.key]}</dd>
        </div>
      ))}
      <div className="flex flex-col-reverse">
        <dt className={`whitespace-nowrap text-[0.7rem] ${pastDue ? "font-semibold text-brand" : "text-muted"}`}>Past Due</dt>
        <dd className={`text-xl font-black tabular-nums ${pastDue ? "text-brand" : "text-neutral-500"}`}>{pastDue ?? "–"}</dd>
      </div>
    </dl>
  );
}
