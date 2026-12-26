import { ChevronDown } from "lucide-react"
import type { BidDraft } from "@/lib/tenders-shared"
import DraftMarkdown from "@/components/tenders/draft-markdown"

/**
 * Expandable bid-draft sections for a top pick. Native `<details>` keeps this a server
 * component — no client JS, keyboard-accessible, works on any screen width.
 *
 * The draft is a starting page written from the tender notice, not a finished
 * submission, and the copy says so where the reader meets it. `draft.pricing` is not shown:
 * the drafter only writes a placeholder there. Section bodies are the
 * drafter's markdown subset, rendered by `DraftMarkdown` (lists, task items, tables, bold).
 */
export default function BidDraftPanel({ draft }: { draft: BidDraft }) {
  const sections: Array<{ id: string; title: string; body: string }> = [
    { id: "profile", title: "Company profile", body: draft.company_profile },
    { id: "mapping", title: "Capability mapping", body: draft.capability_mapping },
    { id: "compliance", title: "Compliance checklist", body: draft.compliance_checklist },
  ]

  return (
    <div className="mt-4 space-y-2">
      {sections.map((section) => (
        <details key={section.id} className="group rounded-lg border border-border/50 bg-background/50">
          <summary className="flex cursor-pointer items-center justify-between gap-2 px-4 py-2.5 text-sm font-medium text-[#1abc9c] list-none [&::-webkit-details-marker]:hidden">
            {section.title}
            <ChevronDown className="w-4 h-4 shrink-0 transition-transform group-open:rotate-180" />
          </summary>
          <div className="px-4 pb-4">
            <DraftMarkdown body={section.body} />
          </div>
        </details>
      ))}
    </div>
  )
}
