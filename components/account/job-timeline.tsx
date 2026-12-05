import { CheckIcon, XIcon } from "lucide-react"

import { JOB_STEPS, type JobStatus, STATUS_LABEL } from "@/lib/hs-data"
import { cn } from "@/lib/utils"

const HINT: Partial<Record<JobStatus, string>> = {
  offered: "Waiting for the pro to accept.",
  accepted: "The pro will come at the booked time.",
  on_the_way: "The pro is heading to you.",
  in_progress: "Work has started.",
  completed: "All done.",
}

/** Offered → Accepted → On the way → In progress → Completed. Steps before the current one get a tick. */
export function JobTimeline({ status, cancelReason, refunded }: { status: JobStatus; cancelReason?: string; refunded?: boolean }) {
  if (status === "cancelled")
    return (
      <p className="flex items-center gap-3 rounded-2xl bg-muted p-4 text-sm">
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-background text-muted-foreground">
          <XIcon className="size-4" aria-hidden />
        </span>
        <span>
          HomeHelp cancelled this job{cancelReason ? `: ${cancelReason}` : "."}{" "}
          {refunded ? "Your deposit is refunded in full within 5 business days." : ""}
        </span>
      </p>
    )
  if (status === "declined")
    return (
      <p className="flex items-center gap-3 rounded-2xl bg-destructive/8 p-4 text-sm">
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-destructive/15 text-destructive">
          <XIcon className="size-4" aria-hidden />
        </span>
        The pro declined this job. Your deposit is refunded in full within 5 business days.
      </p>
    )
  const current = JOB_STEPS.indexOf(status)
  return (
    <ol className="relative">
      {JOB_STEPS.map((step, i) => {
        const done = i < current || status === "completed"
        const now = i === current && status !== "completed"
        return (
          <li key={step} className="relative flex gap-4 pb-6 last:pb-0" aria-current={now ? "step" : undefined}>
            {i < JOB_STEPS.length - 1 && (
              <span aria-hidden className={cn("absolute top-8 bottom-0 left-[0.9375rem] w-0.5", i < current ? "bg-success" : "bg-border")} />
            )}
            <span
              className={cn(
                "relative grid size-8 shrink-0 place-items-center rounded-full border-2 text-xs font-semibold",
                done && "border-success bg-success text-success-foreground",
                now && "border-primary bg-primary/10 text-primary",
                !done && !now && "border-border bg-background text-muted-foreground"
              )}
            >
              {done ? <CheckIcon className="size-4" aria-hidden /> : i + 1}
              {now && <span className="absolute inset-0 animate-ping rounded-full border-2 border-primary/40 motion-reduce:hidden" aria-hidden />}
            </span>
            <div className="pt-1">
              <p className={cn("font-medium", !done && !now && "text-muted-foreground")}>
                {STATUS_LABEL[step]}
                <span className="sr-only">{done ? " (done)" : now ? " (current step)" : " (not yet)"}</span>
              </p>
              {now && <p className="mt-0.5 text-sm text-muted-foreground">{HINT[step]}</p>}
            </div>
          </li>
        )
      })}
    </ol>
  )
}
