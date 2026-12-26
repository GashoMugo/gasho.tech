"use client"

import type { ReactNode } from "react"
import { deadlineLabel, deadlineTone, formatDeadline, isOpen, type DeadlineTone } from "@/lib/tenders-shared"
import { useNow } from "@/components/tenders/use-now"

const TONE_CLASSES: Record<DeadlineTone, string> = {
  closed: "text-muted-foreground/70",
  urgent: "text-red-600 dark:text-red-400 font-semibold",
  soon: "text-amber-600 dark:text-amber-400 font-medium",
  open: "text-emerald-600 dark:text-emerald-400",
}

export function LiveDeadline({ deadline, renderedAt }: { deadline: string; renderedAt: string }) {
  const now = useNow(renderedAt)
  return (
    <div className="whitespace-nowrap">
      <div className="text-sm">{formatDeadline(deadline)}</div>
      <div className={`text-xs ${TONE_CLASSES[deadlineTone(deadline, now)]}`}>{deadlineLabel(deadline, now)}</div>
    </div>
  )
}

/** The pick cards, minus any that have closed by the visitor's clock. */
export default function TopPicks({
  picks,
  renderedAt,
}: {
  picks: Array<{ deadline: string; card: ReactNode }>
  renderedAt: string
}) {
  const now = useNow(renderedAt)
  const open = picks.filter((pick) => isOpen(pick.deadline, now))

  if (open.length === 0) {
    return (
      <p className="bg-card border border-border/50 rounded-xl p-6 text-muted-foreground max-w-3xl leading-relaxed">
        {picks.length === 0
          ? "No top picks in this run. A tender gets a bid draft only if its capability fit is 3 or more and there are at least 3 days left to prepare, and none in this run meets both."
          : "No top picks are open. Every tender picked in the last refresh has closed."}
      </p>
    )
  }

  return (
    <>
      <p className="text-muted-foreground mb-6 max-w-3xl leading-relaxed">
        The highest-scoring tenders in this run that fit and still left time to prepare. Each
        one comes with a first-draft bid response — open the sections to see the company
        profile, capability mapping and compliance checklist.
      </p>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{open.map((pick) => pick.card)}</div>
    </>
  )
}
