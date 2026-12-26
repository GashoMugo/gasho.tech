import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"

import { parseDraftMarkdown, parseInline } from "../lib/draft-markdown.ts"

/**
 * The bid-draft panel on /tenders used to print the drafter's markdown raw: "- [ ]" before
 * every checklist item, "**GashoTech**" with its asterisks, and the capability-mapping and
 * pricing tables as rows of "|" pipes. These pin the parser that replaced that.
 */

const textOf = (parts: Array<{ text: string }>) => parts.map((part) => part.text).join("")

test("task items lose their '- [ ]' marker and are flagged as tasks", () => {
  const [block] = parseDraftMarkdown("- [ ] Bid validity period: 8 days\n- [x] Done thing\n- plain bullet")
  assert.equal(block.kind, "list")
  if (block.kind !== "list") return
  assert.deepEqual(
    block.items.map((item) => [item.task, textOf(item.inlines)]),
    [
      [true, "Bid validity period: 8 days"],
      [true, "Done thing"],
      [false, "plain bullet"],
    ],
  )
})

test("indented continuation lines join the bullet above", () => {
  const [block] = parseDraftMarkdown("- Capabilities: custom software and\n  integrations, cybersecurity.\n- Delivery model: agile")
  assert.equal(block.kind, "list")
  if (block.kind !== "list") return
  assert.equal(block.items.length, 2)
  assert.equal(textOf(block.items[0].inlines), "Capabilities: custom software and integrations, cybersecurity.")
})

test("pipe tables become header + rows, separator row dropped", () => {
  const [block] = parseDraftMarkdown(
    "| Line item | Qty |\n|-----------|-----|\n| TODO — item 1 | |\n| **Total bid sum** | |",
  )
  assert.equal(block.kind, "table")
  if (block.kind !== "table") return
  assert.deepEqual(block.header.map(textOf), ["Line item", "Qty"])
  assert.equal(block.rows.length, 2)
  assert.deepEqual(block.rows[1][0], [{ text: "Total bid sum", bold: true }])
})

test("a '|' inside a cell does not add columns", () => {
  const { capability_mapping } = JSON.parse(readFileSync(new URL("./support/tender-draft.json", import.meta.url), "utf8"))
  const table = parseDraftMarkdown(capability_mapping).find((block) => block.kind === "table")
  assert.ok(table && table.kind === "table")
  assert.equal(table.header.length, 2)
  for (const row of table.rows) assert.equal(row.length, 2, `row split into ${row.length} cells`)
  assert.equal(textOf(table.rows[0][1]), "tender text matches /software|application|system|erp|database|data/")
})

test("bold is split out; an unmatched ** stays literal", () => {
  assert.deepEqual(parseInline("**GashoTech** — Nairobi"), [
    { text: "GashoTech", bold: true },
    { text: " — Nairobi", bold: false },
  ])
  assert.deepEqual(parseInline("2 ** 3"), [{ text: "2 ** 3", bold: false }])
})

test("quotes, paragraphs and blank lines are separate blocks", () => {
  const blocks = parseDraftMarkdown("Intro line\nstill intro\n\n> TODO(human): paste profile\n\nOutro")
  assert.deepEqual(
    blocks.map((block) => block.kind),
    ["paragraph", "quote", "paragraph"],
  )
  assert.equal(blocks[0].kind === "paragraph" && textOf(blocks[0].inlines), "Intro line still intro")
})

test("markup in tender text stays text — the parser emits no HTML", () => {
  const blocks = parseDraftMarkdown('- [ ] <img src=x onerror="alert(1)"> **<script>x</script>**')
  assert.equal(blocks.length, 1)
  const json = JSON.stringify(blocks)
  assert.ok(json.includes("<img src=x"), "payload must survive as literal text for React to escape")
  assert.ok(!/"kind":"(html|raw)"/.test(json))
})

test("empty and odd input never throws", () => {
  assert.deepEqual(parseDraftMarkdown(""), [])
  assert.deepEqual(parseDraftMarkdown(undefined as unknown as string), [])
  assert.doesNotThrow(() => parseDraftMarkdown("|\n|---|\n- \n> \n**"))
})

const readJson = (path: string) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"))

const SECTIONS = ["company_profile", "capability_mapping", "compliance_checklist", "pricing"]

function assertParsesClean(draft: Record<string, string>) {
  assert.deepEqual(Object.keys(draft).sort(), [...SECTIONS].sort())
  for (const [section, body] of Object.entries(draft)) {
    // Pricing is only ever a placeholder, so a drafter that leaves it out is not at fault.
    if (section !== "pricing") assert.ok(body.trim(), `${section}: empty`)
    const rendered = JSON.stringify(parseDraftMarkdown(body))
    assert.ok(!rendered.includes("[ ]"), `${section}: '[ ]' leaked into rendered text`)
    assert.ok(!rendered.includes("**"), `${section}: '**' leaked into rendered text`)
    assert.ok(!/"text":"\s*\|/.test(rendered), `${section}: a table pipe leaked into rendered text`)
  }
}

// Recorded drafter output, so the parser is checked even on a day with no top picks.
test("a real drafter draft parses with no raw markers left", () => {
  assertParsesClean(readJson("./support/tender-draft.json"))
})

/**
 * A run can legitimately have no top picks: the drafter only drafts tenders with capability
 * fit >= 3 and deadline feasibility >= 2 (3+ days left). Fewer picks than such tenders, up to
 * three, is a producer fault.
 */
test("the shipped snapshot has a complete draft for every pick, and a pick for each qualifying tender up to three", () => {
  const { tenders, top_picks: picks } = readJson("../data/tenders-snapshot.json")
  assert.ok(Array.isArray(tenders) && Array.isArray(picks), "tenders and top_picks must be arrays")
  const qualifying = tenders.filter(
    (t: { scores: { capability: number; deadline_feasibility: number } }) =>
      t.scores.capability >= 3 && t.scores.deadline_feasibility >= 2,
  )
  // the drafter takes the first three that qualify
  assert.ok(picks.length >= Math.min(3, qualifying.length), `${qualifying.length} tenders qualify but ${picks.length} drafted`)
  for (const pick of picks) assertParsesClean(pick.draft)
})
