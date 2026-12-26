"use client"

import { isStale } from "@/lib/tenders-shared"
import { useNow } from "@/components/tenders/use-now"

/** The hero paragraph. It stops calling the tenders "open" once the refresh is old. */
export default function HeroSummary({
  scored,
  generatedAt,
  renderedAt,
}: {
  scored: number
  generatedAt: string | null
  renderedAt: string
}) {
  const now = useNow(renderedAt)
  const stale = generatedAt !== null && isStale(generatedAt, now)

  let subject = scored > 0 ? `${scored} open tenders` : "Open tenders"
  if (stale) subject = scored > 0 ? `${scored} tenders read at the last refresh` : "Tenders"

  return (
    <p className="text-lg text-white/90 max-w-3xl mx-auto">
      {subject} from Kenya&apos;s national procurement portal, scored on five plain axes and
      ranked, so a small bidding team can see what to read first, with a first-draft response
      for the top picks.{stale ? " Some may have closed since." : ""}
    </p>
  )
}
