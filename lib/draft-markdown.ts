// Pure parser for the markdown subset tender-finder's drafter emits into bid drafts
// (tf/drafter.py): paragraphs, "- " bullets with indented continuation lines, "- [ ]" task
// items, pipe tables, "> " quotes, and **bold** inline. It returns a small block AST that
// components/tenders/draft-markdown.tsx renders as React elements — never as an HTML string.
//
// Why not the blog renderer (lib/studio-api.ts renderMarkdown): that produces HTML for
// dangerouslySetInnerHTML. Draft text is built from third-party tender notices, so it is
// untrusted; rendering through React elements keeps every character inert by construction.
// MUST stay free of node:* imports — it is imported by a component.

export type Inline = { text: string; bold: boolean }

export type DraftBlock =
  | { kind: "paragraph"; inlines: Inline[] }
  | { kind: "quote"; inlines: Inline[] }
  | { kind: "list"; items: Array<{ task: boolean; inlines: Inline[] }> }
  | { kind: "table"; header: Inline[][]; rows: Inline[][][] }

/** Split `**bold**` runs; an unmatched `**` stays literal text. */
export function parseInline(raw: string): Inline[] {
  const out: Inline[] = []
  const re = /\*\*(.+?)\*\*/g
  let last = 0
  for (let m = re.exec(raw); m; m = re.exec(raw)) {
    if (m.index > last) out.push({ text: raw.slice(last, m.index), bold: false })
    out.push({ text: m[1], bold: true })
    last = m.index + m[0].length
  }
  if (last < raw.length) out.push({ text: raw.slice(last), bold: false })
  return out.filter((part) => part.text.length > 0)
}

const BULLET = /^[-*]\s+(\[[ xX]\]\s*)?(.*)$/
const TABLE_ROW = /^\|.*\|$/
const TABLE_RULE = /^\|(\s*:?-{3,}:?\s*\|)+$/

/**
 * The drafter does not escape "|" inside a cell (it writes patterns there), so whatever runs
 * past the header's column count belongs to the last column. `columns` 0 means no header.
 */
function cells(row: string, columns = 0): Inline[][] {
  const parts = row.slice(1, -1).split("|")
  if (columns > 0 && parts.length > columns) parts.push(parts.splice(columns - 1).join("|"))
  return parts.map((cell) => parseInline(cell.trim()))
}

/** Drop the drafter's notes to the bid writer ("TODO(human): …") before showing a draft. */
export function withoutDraftingNotes(blocks: DraftBlock[]): DraftBlock[] {
  const isNote = (parts: Inline[]) => parts.some((part) => part.text.includes("TODO("))
  return blocks.flatMap((block): DraftBlock[] => {
    if (block.kind === "list") {
      const items = block.items.filter((item) => !isNote(item.inlines))
      return items.length > 0 ? [{ ...block, items }] : []
    }
    if (block.kind === "table") return [block]
    return isNote(block.inlines) ? [] : [block]
  })
}

/** Parse a draft section body into blocks. Never throws; unknown lines become paragraphs. */
export function parseDraftMarkdown(body: string): DraftBlock[] {
  const lines = (body ?? "").replace(/\r\n?/g, "\n").split("\n")
  const blocks: DraftBlock[] = []
  let i = 0
  while (i < lines.length) {
    const line = lines[i].trim()
    if (!line) {
      i++
      continue
    }

    if (TABLE_ROW.test(line)) {
      const rows: string[] = []
      while (i < lines.length && TABLE_ROW.test(lines[i].trim())) rows.push(lines[i++].trim())
      const body = rows.filter((row) => !TABLE_RULE.test(row))
      const hasHeader = rows.length > 1 && TABLE_RULE.test(rows[1])
      const header = hasHeader ? cells(body[0]) : []
      blocks.push({
        kind: "table",
        header,
        rows: (hasHeader ? body.slice(1) : body).map((row) => cells(row, header.length)),
      })
      continue
    }

    if (BULLET.test(line)) {
      const items: Array<{ task: boolean; inlines: Inline[] }> = []
      while (i < lines.length) {
        const current = lines[i]
        const match = current.trim().match(BULLET)
        if (match) {
          let text = match[2]
          i++
          // Indented continuation lines belong to the item above.
          while (i < lines.length && /^\s{2,}\S/.test(lines[i]) && !BULLET.test(lines[i].trim())) {
            text += " " + lines[i].trim()
            i++
          }
          items.push({ task: Boolean(match[1]), inlines: parseInline(text) })
        } else break
      }
      blocks.push({ kind: "list", items })
      continue
    }

    if (line.startsWith(">")) {
      const parts: string[] = []
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        parts.push(lines[i].trim().replace(/^>\s?/, ""))
        i++
      }
      blocks.push({ kind: "quote", inlines: parseInline(parts.join(" ")) })
      continue
    }

    const parts: string[] = []
    while (i < lines.length) {
      const next = lines[i].trim()
      if (!next || BULLET.test(next) || TABLE_ROW.test(next) || next.startsWith(">")) break
      parts.push(next)
      i++
    }
    blocks.push({ kind: "paragraph", inlines: parseInline(parts.join(" ")) })
  }
  return blocks
}
