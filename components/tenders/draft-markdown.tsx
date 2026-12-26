import { Square } from "lucide-react"
import { parseDraftMarkdown, withoutDraftingNotes, type Inline } from "@/lib/draft-markdown"

/**
 * Renders one bid-draft section body (the drafter's markdown subset) as React elements.
 * Draft text derives from third-party tender notices, so nothing here is ever injected as
 * HTML — every string goes through React's escaping. Long unbroken tokens (document URLs,
 * comma-joined titles) wrap with `break-words` instead of overflowing the card.
 */
function Inlines({ parts }: { parts: Inline[] }) {
  return (
    <>
      {parts.map((part, index) =>
        part.bold ? (
          <strong key={index} className="font-semibold text-foreground">
            {part.text}
          </strong>
        ) : (
          <span key={index}>{part.text}</span>
        ),
      )}
    </>
  )
}

export default function DraftMarkdown({ body }: { body: string }) {
  const blocks = withoutDraftingNotes(parseDraftMarkdown(body))
  return (
    <div className="space-y-3 text-sm text-muted-foreground leading-relaxed [overflow-wrap:anywhere]">
      {blocks.map((block, index) => {
        switch (block.kind) {
          case "paragraph":
            return (
              <p key={index}>
                <Inlines parts={block.inlines} />
              </p>
            )
          case "quote":
            return (
              <p key={index} className="border-l-2 border-[#1abc9c]/50 pl-3 italic">
                <Inlines parts={block.inlines} />
              </p>
            )
          case "list":
            return (
              <ul key={index} className="space-y-1.5">
                {block.items.map((item, itemIndex) => (
                  <li key={itemIndex} className="flex gap-2">
                    {item.task ? (
                      <Square aria-hidden="true" className="mt-0.5 w-4 h-4 shrink-0 text-[#1abc9c]/70" />
                    ) : (
                      <span aria-hidden="true" className="mt-2 w-1.5 h-1.5 rounded-full bg-[#1abc9c]/60 shrink-0" />
                    )}
                    <span className="min-w-0">
                      {item.task ? <span className="sr-only">To do: </span> : null}
                      <Inlines parts={item.inlines} />
                    </span>
                  </li>
                ))}
              </ul>
            )
          case "table":
            return (
              <div key={index} className="overflow-x-auto rounded-md border border-border/50">
                <table className="w-full text-left text-xs">
                  {block.header.length > 0 ? (
                    <thead className="bg-muted/50 text-foreground">
                      <tr>
                        {block.header.map((cell, cellIndex) => (
                          <th key={cellIndex} scope="col" className="px-3 py-2 font-semibold">
                            <Inlines parts={cell} />
                          </th>
                        ))}
                      </tr>
                    </thead>
                  ) : null}
                  <tbody>
                    {block.rows.map((row, rowIndex) => (
                      <tr key={rowIndex} className="border-t border-border/50">
                        {row.map((cell, cellIndex) => (
                          <td key={cellIndex} className="px-3 py-2 align-top">
                            <Inlines parts={cell} />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
        }
      })}
    </div>
  )
}
