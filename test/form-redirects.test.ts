import { test } from "node:test"
import assert from "node:assert/strict"
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs"
import { join, relative, sep } from "node:path"
import { fileURLToPath } from "node:url"

import { CONTACT_ANCHOR, DEFAULT_CONTACT_REDIRECT, contactRedirectUrl } from "../lib/contact-form.ts"

/**
 * Forms on the site post to formsubmit.io, which sends the visitor to the form's `_redirect`
 * URL afterwards. The subscribe form (then in the hero) pointed at /thank-you before that route existed, so every
 * subscriber landed on a 404 (issue #83). There are three such forms: footer subscribe, contact
 * (JSX `value={redirectUrl}`, default in lib/contact-form.ts) and /review.
 *
 * Every `_redirect` target must resolve to a real App Router page. The scan reads the source
 * text, so it can be blind to a form it does not recognise: the form inventory below is the
 * tripwire. Adding, removing or moving a formsubmit.io form means updating FORMS and
 * EXPECTED_FORM_COUNT, and a `_redirect` whose value is a JSX expression must be resolved in
 * EXPRESSION_REDIRECTS.
 */

const root = fileURLToPath(new URL("..", import.meta.url))
const SCANNED_DIRS = ["app", "components"]

/** Every formsubmit.io form on the site: file -> number of forms (each needs one `_redirect`). */
const FORMS: Record<string, number> = {
  "components/sections/contact.tsx": 1,
  "components/sections/review-form.tsx": 1,
  "components/sections/subscribe-form.tsx": 1,
}

/** Total forms the scan must find, so a form the regexes stop recognising fails loudly. */
const EXPECTED_FORM_COUNT = 3

/**
 * `_redirect` fields whose value is a JSX expression, with the URLs it can hold. `source` must
 * still match the component, so the list cannot drift from what the component really renders.
 */
const EXPRESSION_REDIRECTS: Record<string, { expression: string; source: RegExp; urls: string[] }> = {
  "components/sections/contact.tsx": {
    expression: "redirectUrl",
    // Server render / no-JavaScript default, then the on-mount value (lib/contact-form.ts).
    source: /useState\(DEFAULT_CONTACT_REDIRECT\)/,
    urls: [
      DEFAULT_CONTACT_REDIRECT,
      contactRedirectUrl("https://gashotech.com/"),
      contactRedirectUrl("https://gashotech.com/contact"),
    ],
  },
}

type RedirectField = { file: string; literal?: string; expression?: string }

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) return sourceFiles(path)
    return /\.(tsx|ts)$/.test(name) ? [path] : []
  })
}

/** Repo-relative path with forward slashes, e.g. "components/sections/hero.tsx". */
function rel(path: string): string {
  return relative(root, path).split(sep).join("/")
}

const sources = SCANNED_DIRS.flatMap((dir) => sourceFiles(join(root, dir))).map((path) => ({
  file: rel(path),
  text: readFileSync(path, "utf8"),
}))

function count(text: string, pattern: RegExp): number {
  return [...text.matchAll(pattern)].length
}

const FORM_ACTION = /action=["']https:\/\/formsubmit\.io\//g
const REDIRECT_NAME = /name=["']_redirect["']/g
const REDIRECT_INPUT = /<input\b[^>]*\bname=["']_redirect["'][^>]*>/g
const VALUE = /\bvalue=(?:"([^"]*)"|'([^']*)'|\{\s*([^}]*?)\s*\})/

function redirectFields(): RedirectField[] {
  return sources.flatMap(({ file, text }) =>
    [...text.matchAll(REDIRECT_INPUT)].map(([tag]) => {
      const value = tag.match(VALUE)
      assert.ok(value, `${file}: _redirect input has no value attribute the scan understands: ${tag}`)
      const literal = value[1] ?? value[2]
      return literal !== undefined ? { file, literal } : { file, expression: value[3] }
    }),
  )
}

function resolvedTargets(): Array<{ file: string; url: string }> {
  return redirectFields().flatMap(({ file, literal, expression }) => {
    if (literal !== undefined) return [{ file, url: literal }]
    const known = EXPRESSION_REDIRECTS[file]
    assert.ok(
      known && known.expression === expression,
      `${file}: _redirect value={${expression}} is not resolved; add it to EXPRESSION_REDIRECTS`,
    )
    const text = sources.find((source) => source.file === file)!.text
    assert.match(text, known.source, `${file}: EXPRESSION_REDIRECTS no longer matches how ${expression} is set`)
    return known.urls.map((url) => ({ file, url }))
  })
}

/** App Router page for a pathname: "/" -> app/page.tsx, "/a/b" -> app/a/b/page.tsx. */
function pageFor(pathname: string): string {
  const segments = pathname.replace(/\/+$/, "").split("/").filter(Boolean)
  return join(root, "app", ...segments, "page.tsx")
}

test("every formsubmit.io form is in the inventory", () => {
  const found = Object.fromEntries(
    sources.map(({ file, text }) => [file, count(text, FORM_ACTION)] as const).filter(([, n]) => n > 0),
  )
  assert.deepEqual(found, FORMS, "formsubmit.io forms changed; update FORMS in this test")
})

test("the scan finds exactly the expected number of forms and _redirect fields", () => {
  const named = Object.fromEntries(
    sources.map(({ file, text }) => [file, count(text, REDIRECT_NAME)] as const).filter(([, n]) => n > 0),
  )
  assert.deepEqual(named, FORMS, "each formsubmit.io form needs exactly one _redirect field")

  const inventory = Object.values(FORMS).reduce((sum, n) => sum + n, 0)
  assert.equal(inventory, EXPECTED_FORM_COUNT, "FORMS and EXPECTED_FORM_COUNT disagree; update both together")
  assert.equal(
    redirectFields().length,
    EXPECTED_FORM_COUNT,
    "the _redirect scan missed a field; its <input> regex is out of date",
  )
})

test("the subscribe form still redirects to /thank-you", () => {
  const file = "components/sections/subscribe-form.tsx"
  const subscribe = redirectFields().filter((field) => field.file === file)
  assert.deepEqual(subscribe, [{ file, literal: "https://gashotech.com/thank-you" }])
})

test("the /review form still redirects to /review/thanks", () => {
  const review = redirectFields().filter(({ file }) => file === "components/sections/review-form.tsx")
  assert.deepEqual(review, [
    { file: "components/sections/review-form.tsx", literal: "https://gashotech.com/review/thanks" },
  ])
})

test("the contact form's redirect is resolved from lib/contact-form.ts", () => {
  const contact = resolvedTargets().filter(({ file }) => file === "components/sections/contact.tsx")
  assert.ok(contact.some(({ url }) => url === DEFAULT_CONTACT_REDIRECT), "contact form default redirect not covered")
})

test("every form _redirect target is a real gashotech.com page", () => {
  const targets = resolvedTargets()
  assert.ok(targets.length >= EXPECTED_FORM_COUNT, "found too few _redirect targets; the scan itself is broken")
  for (const { file, url } of targets) {
    const { hostname, pathname, hash } = new URL(url)
    assert.match(hostname, /(^|\.)gashotech\.com$/, `${file} redirects off-site to ${url}`)
    const page = pageFor(pathname)
    assert.ok(existsSync(page), `${file} redirects to ${url}, but ${rel(page)} does not exist (404)`)
    if (hash) {
      const id = hash.slice(1)
      assert.ok(
        sources.some(({ text }) => text.includes(`id="${id}"`)),
        `${file} redirects to ${url}, but no element has id="${id}"`,
      )
    }
  }
})

test("the contact redirect lands on the contact section", () => {
  assert.equal(new URL(DEFAULT_CONTACT_REDIRECT).hash, `#${CONTACT_ANCHOR}`)
})

for (const path of ["/thank-you", "/review/thanks"]) {
  test(`${path} is kept out of search results`, () => {
    const page = readFileSync(pageFor(path), "utf8")
    assert.match(page, /robots:\s*\{[^}]*index:\s*false/, `${path} must set robots index: false`)
  })
}
