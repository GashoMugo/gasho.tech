import { test } from "node:test"
import assert from "node:assert/strict"
import { existsSync, readdirSync, readFileSync } from "node:fs"

import { services } from "../data/services.ts"

/** Every source file that can put words on the site, in a title, llms.txt or structured data. */
function sources(dir: string): string[] {
  return readdirSync(new URL(`../${dir}/`, import.meta.url), { withFileTypes: true }).flatMap((entry) => {
    const path = `${dir}/${entry.name}`
    if (entry.isDirectory()) return sources(path)
    return /\.(tsx?|json)$/.test(entry.name) ? [path] : []
  })
}

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8")
const files = ["app", "components", "data", "lib"].flatMap(sources)

/** The site's own copy. Blog posts may explain these terms in general. */
const copy = files.filter((path) => path !== "data/blogs.json")

function absent(pattern: RegExp, where = copy) {
  assert.deepEqual(where.filter((path) => pattern.test(read(path))), [], `${pattern} is back`)
}

test("superseded monitoring wording stays out", () => {
  absent(/Nairobi-based SOC|human triage/i, files)
  absent(/our Nairobi SOC|24\/7 (security )?monitoring|monthly threat reports|live detection demo/i)
  absent(/24\/7 cybersecurity/i, files)
})

test("superseded service list stays out", () => {
  // The one FAQ question that names all three terms, so people searching for them find it.
  const text = (path: string) => read(path).replace("SOC, EDR or MDR: which do I need?", "")
  assert.deepEqual(copy.filter((path) => /SOC, EDR|SOC\/EDR|SOC EDR/.test(text(path))), [])
})

test("superseded sales wording stays out", () => {
  absent(/BEST EXPERIENCE|industry experts|leading tech startup/i)
  absent(/our team of experts|As a leading AI|efficiency boost in the first quarter/i, files)
  absent(/pay for itself|most common automation|4–8 weeks|algorithmic trading|predictive diagnostics/i)
})

test("internal tool pages stay out of listings", () => {
  for (const path of ["app/sitemap.ts", "app/llms.txt/route.ts"]) assert.doesNotMatch(read(path), /blog-studio/, path)
  assert.doesNotMatch(read("app/services/[slug]/page.tsx"), /href="\/blogs\/studio"/)
  for (const path of ["app/services/page.tsx", "app/llms-full.txt/route.ts"]) assert.match(read(path), /!\w+\.internal/, path)
  assert.ok(existsSync(new URL("../app/blogs/studio/layout.tsx", import.meta.url)), "studio needs a noindex layout")
  assert.match(read("app/blogs/studio/layout.tsx"), /index: false/)
})

test("the profile page stays out of listings", () => {
  for (const path of ["app/sitemap.ts", "app/llms.txt/route.ts"]) assert.doesNotMatch(read(path), /\/profile/, path)
})

const published: { slug: string; title: string; excerpt: string; content: string }[] = JSON.parse(
  read("data/blogs.json")
).posts.filter((post: { published: boolean }) => post.published)
const textOf = (post: (typeof published)[number]) => `${post.title}\n${post.excerpt}\n${post.content}`
const postsWith = (pattern: RegExp) => published.filter((post) => pattern.test(textOf(post))).map((post) => post.slug)

test("published text holds no template leftovers", () => {
  const pattern = /\[INTERNAL|\[GashoTech website\]|700[\s-]?123[\s-]?456/i
  assert.deepEqual(postsWith(pattern), [])
  absent(pattern)
})

test("superseded security service wording stays out", () => {
  const offer = /managed[\w ,-]{0,30}(security|detection)/i
  absent(offer)
  const claims = published.flatMap((post) =>
    textOf(post)
      .split(/(?<=[.!?])\s+|\n/)
      .filter((sentence) => /GashoTech|\b(we|our)\b/i.test(sentence) && offer.test(sentence))
  )
  assert.deepEqual(claims, [])
})

test("superseded result wording stays out", () => {
  assert.deepEqual(postsWith(/70% reduction in response time|40% increase in lead conversion|AI agents have reported|almost every client engagement/i), [])
  assert.deepEqual(postsWith(/GashoTech, we are at the forefront/i), [])
})

test("superseded commitment wording stays out", () => {
  absent(/team or ours|fixes what the assessment finds|written playbook/i)
  absent(/monitor[^."\n]{0,80}day and night|day and night[^."\n]{0,40}monitor/i)
})

test("superseded exam app wording stays out", () => {
  assert.doesNotMatch(read("data/projects.ts"), /AI tutor per module|module's AI tutor|weak topics surface|per-module tutor|tutor (conversations|questions)/)
  const examPosts = published.filter((post) => /ICDL|revision\.gashotech/i.test(textOf(post)))
  assert.ok(examPosts.length > 0, "expected a post about the exam app")
  const old = /tutor|weak (areas|topics)|adapts to each learner|ace your certification/i
  assert.deepEqual(examPosts.filter((post) => old.test(textOf(post))).map((post) => post.slug), [])
})

test("search questions and titles are present", () => {
  const find = (slug: string) => services.find((service) => service.slug === slug)!
  const faq = find("cybersecurity").faq.find((item) => item.q === "SOC, EDR or MDR: which do I need?")
  assert.ok(faq?.link, "the FAQ links to the explainer post")
  assert.match(faq.a, /If you are a small organisation, start with/)
  assert.ok(published.some((post) => `/blogs/${post.slug}` === faq.link!.href), faq.link.href)
  assert.match(read("app/services/[slug]/page.tsx"), /item\.link\.href/)
  const title = find("automation").seoTitle
  assert.equal(title, "AI Automation Agency in Kenya: RPA and M-Pesa")
  assert.ok(`${title} | GashoTech`.length <= 60, title)
})

test("marketing copy uses British spelling", () => {
  const marketing = [
    "data/services.ts",
    "data/solutions.ts",
    "app/services/[slug]/page.tsx",
    "app/services/page.tsx",
    "app/llms.txt/route.ts",
    "components/sections/about.tsx",
  ]
  absent(/\b(speciali[z]\w*|customi[z]\w*|optimi[z]\w*|personali[z]\w*|moderni[z]e|analy[z]ing|behaviors?|prioriti[z]e)\b/i, marketing)
  absent(/cutting-edge|fully AI-driven/i, marketing)
  assert.equal(read("app/llms-full.txt/route.ts").split(".filter((s) => !s.internal)").length, 2)
})

test("published contact details are ours and complete", () => {
  const addresses = published.flatMap((post) => textOf(post).match(/[\w.+-]*@gasho[\w-]*(\.\w+)+/gi) ?? [])
  assert.deepEqual(addresses.filter((address) => address !== "contact@gashotech.com"), [])
})

test("published posts have no broken line breaks", () => {
  assert.deepEqual(postsWith(/^[ \t]*[nrt][ \t]*$/m), [])
})

test("superseded post wording stays out", () => {
  assert.deepEqual(postsWith(/fully AI-driven|entire operations run on AI|What GashoTech Is Seeing/i), [])
})

test("writer prompts rule out invented figures and results", () => {
  for (const route of ["write", "generate-all"]) {
    const prompt = read(`app/api/studio/${route}/route.ts`)
    assert.match(prompt, /invent(ed)? statistics/i, route)
    assert.match(prompt, /client results/i, route)
  }
})

test("24/7 support is offered where people decide to get in touch", () => {
  const line = /24\/7 support[:,] (we are )?on call day and night, with AI agents that pick up and follow up on customer issues/
  for (const path of [
    "app/services/[slug]/page.tsx",
    "data/services.ts",
    "app/llms.txt/route.ts",
    "components/sections/contact.tsx",
  ]) {
    assert.match(read(path), line, path)
  }
})

test("commitments are stated", () => {
  assert.match(read("data/services.ts"), /Response times are agreed in writing/)
  assert.match(read("data/services.ts"), /We agree a timeline in writing/)
  assert.match(read("data/services.ts"), /with a demo at each stage/)
  assert.match(read("data/services.ts"), /we estimate the hours it will save/)
  assert.match(
    read("components/sections/about.tsx").replace(/\s+/g, " "),
    /Every system we ship goes through a security review before it goes live/
  )
})

test("superseded support wording stays out", () => {
  absent(/staffed|our (Nairobi )?SOC|Nairobi SOC|SOC in Nairobi|our (analysts|security team|security operations)/i)
  absent(/managed (SOC|EDR|MDR)\b|monthly threat reports|live detection demo/i)
  absent(/24\/7 (security )?(monitoring|SOC|operations|cybersecurity|detection)/i)
  absent(/Nairobi-based SOC|human triage/i, files)
})
