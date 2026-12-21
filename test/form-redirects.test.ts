import { test } from "node:test"
import assert from "node:assert/strict"
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs"
import { join } from "node:path"
import { fileURLToPath } from "node:url"

/**
 * The hero subscribe form posts to formsubmit.io, which sends the visitor to the
 * form's `_redirect` URL afterwards. It pointed at /thank-you before that route
 * existed, so every subscriber landed on a 404 (issue #83).
 *
 * Every on-site `_redirect` target in a component must resolve to a real App
 * Router page.
 */

const root = fileURLToPath(new URL("..", import.meta.url))

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) return sourceFiles(path)
    return /\.(tsx|ts)$/.test(name) ? [path] : []
  })
}

function redirectTargets(): Array<{ file: string; url: string }> {
  const pattern = /name=["']_redirect["']\s+value=["']([^"']+)["']/g
  return sourceFiles(join(root, "components")).flatMap((file) =>
    [...readFileSync(file, "utf8").matchAll(pattern)].map((match) => ({ file, url: match[1] })),
  )
}

/** App Router page for a pathname: "/" -> app/page.tsx, "/a/b" -> app/a/b/page.tsx. */
function pageFor(pathname: string): string {
  const segments = pathname.replace(/\/+$/, "").split("/").filter(Boolean)
  return join(root, "app", ...segments, "page.tsx")
}

test("the hero subscribe form still redirects after submission", () => {
  const hero = redirectTargets().filter(({ file }) => file.endsWith(join("sections", "hero.tsx")))
  assert.equal(hero.length, 1, "expected one _redirect field in the hero form")
})

test("every on-site form _redirect target is a real page", () => {
  const targets = redirectTargets()
  assert.ok(targets.length > 0, "found no _redirect fields; the scan itself is broken")
  for (const { file, url } of targets) {
    const { hostname, pathname } = new URL(url)
    if (!/(^|\.)gashotech\.com$/.test(hostname)) continue
    const page = pageFor(pathname)
    assert.ok(
      existsSync(page),
      `${file.slice(root.length)} redirects to ${url}, but ${page.slice(root.length)} does not exist (404)`,
    )
  }
})

test("/thank-you is kept out of search results", () => {
  const page = readFileSync(pageFor("/thank-you"), "utf8")
  assert.match(page, /robots:\s*\{[^}]*index:\s*false/, "/thank-you must set robots index: false")
})
