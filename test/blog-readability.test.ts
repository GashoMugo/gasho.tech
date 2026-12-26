import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"

import { renderMarkdown } from "../lib/studio-api.ts"
import * as display from "../lib/blog-display.ts"

test("bulleted and numbered lists keep their markers", () => {
  assert.match(renderMarkdown("- one\n- two"), /<ul class="list-disc[^"]*"><li>one<\/li><li>two<\/li><\/ul>/)
  assert.match(renderMarkdown("3. three\n4. four"), /<ol start="3" class="list-decimal[^"]*"><li>three<\/li><li>four<\/li><\/ol>/)
})

test("a table has a header row and separate cells", () => {
  const html = renderMarkdown("| Amount | Fee |\n|---|---|\n| 1 - 100 | Free |")
  assert.match(html, /<th[^>]*>Amount<\/th><th[^>]*>Fee<\/th><\/tr><tr><td[^>]*>1 - 100<\/td><td[^>]*>Free<\/td>/)
  assert.doesNotMatch(html, /\|/)
})

test("links in a post body are underlined", () => {
  const page = readFileSync(new URL("../app/blogs/[slug]/page.tsx", import.meta.url), "utf8")
  assert.match(page, /\[&_a\]:underline/)
})

test("a first heading that repeats the title is left out of the body", () => {
  const body = display.bodyWithoutRepeatedTitle
  assert.equal(body({ title: "A Post: Part One", content: "## A post — part one\n\nText." }), "Text.")
  assert.equal(body({ title: "Rules Are Here: Details", content: "# Rules Are Here\n\nText." }), "Text.")
})

test("any other first heading stays", () => {
  const body = display.bodyWithoutRepeatedTitle
  for (const content of ["## The short version\n\nText.", "## Rules Are Here\n\nText.", "Text.\n\n# Rules Are Here: Details"]) {
    assert.equal(body({ title: "Rules Are Here: Details", content }), content)
  }
})

test("a long page title drops the brand suffix, and a short search title wins", () => {
  const long = "x".repeat(70)
  assert.deepEqual(display.pageTitleFor({ title: long }), { absolute: long })
  assert.equal(display.pageTitleFor({ title: long, searchTitle: "Short one" }), "Short one")
})

test("service page titles fit in search results", () => {
  const source = readFileSync(new URL("../data/services.ts", import.meta.url), "utf8")
  const titles = [...source.matchAll(/seoTitle: "([^"]+)"/g)].map((m) => m[1])
  assert.equal(titles.length, 6)
  for (const title of titles) assert.ok(`${title} | GashoTech`.length <= 60, title)
})

test("every word of every published post is still rendered, in order", () => {
  const { posts } = JSON.parse(readFileSync(new URL("../data/blogs.json", import.meta.url), "utf8"))
  const words = (s: string): string[] => s.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []
  for (const post of posts.filter((p: { published: boolean }) => p.published)) {
    const body = display.bodyWithoutRepeatedTitle(post)
    const source = body
      .replace(/\[([^\]]+)\]\((?:https?:|\/)[^)\s]*\)/g, "$1")
      .replace(/^\d+\. /gm, "")
    const shown = words(renderMarkdown(body).replace(/<[^>]+>/g, " "))
    let at = 0
    for (const word of words(source)) {
      at = shown.indexOf(word, at) + 1
      assert.ok(at > 0, `${post.slug}: lost "${word}"`)
    }
  }
})
