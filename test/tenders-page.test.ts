import "./support/tsx-hook.mjs"
import "./support/browser-clock-hook.mjs"

import { test } from "node:test"
import assert from "node:assert/strict"
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { createElement } from "react"
import ReactDOMServer from "react-dom/server"

/** Renders the real /tenders page against made-up snapshots. */

const draft = JSON.parse(readFileSync(new URL("./support/tender-draft.json", import.meta.url), "utf8"))

const workdir = mkdtempSync(join(tmpdir(), "tenders-page-"))
mkdirSync(join(workdir, "data"))
process.chdir(workdir) // the loader reads data/tenders-snapshot.json from the cwd
const { default: TendersPage } = await import("../app/tenders/page.tsx")

const { getProject } = await import("../data/projects.ts")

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


const pick = (title: string, days: number) => ({ ...tender(title, { capability: 5, days }), draft })

test("tenders with no capability match are left out, and no claim to cover every tender", () => {
  const html = render({ tenders: [tender("Website redesign"), tender("Road grading", { capability: 0 })] })
  assert.ok(html.includes("Website redesign"))
  assert.ok(!html.includes("Road grading"), "a capability-0 tender is still listed")
  assert.ok(!/every open tender|can actually win/i.test(html))
  assert.match(html, /300 open tenders/)
})

test("source faults and run internals are not shown to visitors", () => {
  const html = render()
  assert.ok(html.includes("PPIP / tenders.go.ke"))
  for (const fault of ["degraded", "failed", "2020-09-21", "FetchError", "robots.txt", "County portals", "Gazette:", "within cap", "HTTP requests"]) {
    assert.ok(!html.includes(fault), `"${fault}" is on the public page`)
  }
})

test("a tender that closed after the last refresh is not shown as open", () => {
  const html = render({
    generated_at: new Date(Date.now() - 7 * DAY).toISOString(),
    tenders: [tender("Closed yesterday", { days: -1 }), tender("Still open", { days: 4 })],
    top_picks: [pick("Closed pick", -1)],
  })
  assert.ok(html.includes("Still open"))
  assert.ok(!html.includes("Closed yesterday"), "closed tender still in the table")
  assert.ok(!html.includes("Closed pick"), "closed tender still a top pick")
  assert.match(html, /4 days left/)
  assert.match(html, /Every tender picked in the last refresh has closed/)
})

test("drafting notes and placeholder pricing are not on the public page", () => {
  assert.ok(JSON.stringify(draft).includes("TODO(human)"), "the recorded draft must still carry notes")
  const html = render({ top_picks: [pick("Portal build", 9)] })
  assert.ok(html.includes("Delivery model"), "the draft itself must still show")
  assert.ok(html.includes("Compliance checklist"))
  assert.ok(!html.includes("TODO"), "drafting note or placeholder row on the page")
  assert.ok(!/pricing placeholder|Total bid sum|Unit price/i.test(html), "placeholder pricing on the page")
})

test("a services notice with no keyword match is not listed as a match", () => {
  const html = render({ tenders: [tender("Network switches", { capability: 2 }), tender("Street cleaning", { capability: 1 })] })
  assert.ok(html.includes("Network switches"))
  assert.ok(!html.includes("Street cleaning"), "a capability-1 tender is still listed")
  assert.ok(!html.includes("match at least one ICT"))
})

test("a run where no tender reaches capability 2 says so, not that they closed", () => {
  const html = render({ tenders: [tender("Driving lessons", { capability: 1 })] })
  assert.match(html, /No tender in this run mentions an ICT or consultancy keyword/)
  assert.ok(!html.includes("has closed"))
})

test("the project page does not advertise a pricing section", () => {
  assert.doesNotMatch(getProject("tender-rfq-finder")!.workflow!, /pricing/i)
})

type Browser = {
  inBrowser?: boolean
  clockStore?: { subscribe: (onChange: () => void) => () => void }
  window?: unknown
}
const browser = globalThis as unknown as Browser

/** The page as a visitor sees it `days` after it was rendered and cached. */
function visitLater(days: number, overrides: Record<string, unknown>) {
  const realNow = Date.now
  render(overrides) // writes the snapshot; `new Date()` in the page stays at render time
  const later = realNow() + days * DAY
  Date.now = () => later
  browser.inBrowser = true
  try {
    return ReactDOMServer.renderToStaticMarkup(createElement(TendersPage))
  } finally {
    Date.now = realNow
    browser.inBrowser = false
  }
}

test("in the browser, days left and closed tenders follow the visitor's clock", () => {
  const overrides = { tenders: [tender("Closes soon", { days: 2 }), tender("Closes later", { days: 10 })], top_picks: [pick("Early pick", 2)] }
  assert.ok(render(overrides).includes("Closes soon"), "open when the page was rendered")
  const html = visitLater(5, overrides)
  assert.ok(!html.includes("Closes soon"), "closed tender still in the table")
  assert.ok(!html.includes("Early pick"), "closed tender still a top pick")
  assert.match(html, /[45] days left/)
})

test("the browser clock keeps ticking while the page is open", () => {
  let tick = () => {}
  let cleared: number | undefined
  browser.window = { setInterval: (fn: () => void) => { tick = fn; return 7 }, clearInterval: (id: number) => { cleared = id } }
  render()
  let changes = 0
  const stop = browser.clockStore!.subscribe(() => changes++)
  tick()
  assert.equal(changes, 1)
  stop()
  assert.equal(cleared, 7)
  delete browser.window
})

test("a fresh page calls the tenders open and states the refresh schedule", () => {
  const html = render()
  assert.match(html, /300 open tenders/)
  assert.ok(html.includes("refreshes every 3 hours</span>"))
})

test("once refreshes stop, the count and refresh wording follow the visitor's clock", () => {
  const stale = [
    render({ generated_at: new Date(Date.now() - 7 * DAY).toISOString() }), // old when rendered
    visitLater(7, {}), // fresh when rendered, then cached
  ]
  for (const html of stale) {
    assert.ok(!html.includes("300 open tenders"), "still calls them open")
    assert.ok(!html.includes("refreshes every 3 hours</span>"), "still promises a refresh")
    assert.match(html, /300 tenders read at the last refresh/)
    assert.match(html, /a refresh is overdue/)
  }
})
