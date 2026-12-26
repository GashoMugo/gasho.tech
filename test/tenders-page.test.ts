import "./support/tsx-hook.mjs"

import { test } from "node:test"
import assert from "node:assert/strict"
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { createElement } from "react"
import ReactDOMServer from "react-dom/server"

/** Renders the real /tenders page against made-up snapshots. */

const workdir = mkdtempSync(join(tmpdir(), "tenders-page-"))
mkdirSync(join(workdir, "data"))
process.chdir(workdir) // the loader reads data/tenders-snapshot.json from the cwd
const { default: TendersPage } = await import("../app/tenders/page.tsx")

const DAY = 86_400_000
/** "YYYY-MM-DD HH:MM" in East Africa Time, `days` from now. */
const eat = (days: number) =>
  new Date(Date.now() + days * DAY + 3 * 3_600_000).toISOString().slice(0, 16).replace("T", " ")

function tender(title: string, { capability = 3, days = 10 } = {}) {
  return {
    rank: 1,
    title,
    buyer: "Example County",
    category: "Services",
    deadline: eat(days),
    scores: { capability, deadline_feasibility: 3, buyer_credibility: 5, value: 2, competition: 2 },
    total: 15,
    url: `https://tenders.go.ke/tenders/${encodeURIComponent(title)}`,
    source: "ppip",
  }
}

function render(overrides: Record<string, unknown> = {}) {
  const tenders = (overrides.tenders as unknown[]) ?? [tender("Website redesign")]
  writeFileSync(
    join(workdir, "data/tenders-snapshot.json"),
    JSON.stringify({
      schema_version: 1,
      generated_at: new Date(Date.now() - 3_600_000).toISOString(),
      generator: "tender-finder",
      run: { elapsed_seconds: 32.1, http_requests: 1, records_scored: 300, records_excluded: 16, budget_status: "within cap" },
      source_health: [
        { source: "PPIP / tenders.go.ke (national portal API)", status: "ok", records: 300, detail: "fetched 30 page(s)" },
        { source: "County portals", status: "degraded", records: 0, detail: "newest 2020-09-21" },
        { source: "Kenya Gazette", status: "failed", records: 0, detail: "FetchError: disallowed by robots.txt" },
      ],
      top_picks: [],
      totals: { active_tenders_seen: 300, scored: 300, top_picks: 0 },
      ...overrides,
      tenders,
    }),
  )
  return ReactDOMServer.renderToStaticMarkup(createElement(TendersPage))
}

test("a run with no top picks says so instead of showing an empty grid", () => {
  const html = render()
  assert.match(html, /No top picks in this run/)
  assert.ok(!html.includes("The three highest-scoring"), "still promises three picks")
})

test("a run that read no tenders says so, not 'First refresh pending'", () => {
  const html = render({ tenders: [] })
  assert.match(html, /No tenders in the latest run/)
  assert.ok(!html.includes("First refresh pending"))
})

