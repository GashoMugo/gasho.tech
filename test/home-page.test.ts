import { test } from "node:test"
import assert from "node:assert/strict"
import { existsSync, readFileSync } from "node:fs"

/** The home page's first screen and the chat widget. Source-level: the repo has no DOM test runner. */

const root = new URL("../", import.meta.url)
const read = (path: string) => readFileSync(new URL(path, root), "utf8")

test("the first screen has the headline, the subscribe form and no phone number", () => {
  const hero = read("components/sections/hero.tsx")
  assert.match(hero, /THE BEST EXPERIENCE WITH ICT/)
  assert.match(hero, /<form[\s\S]*?name="emailadr"[\s\S]*?Subscribe/)
  assert.doesNotMatch(hero, /telHref|contactInfo|tel:|wa\.me|\+254/)
})

test("every page shows the chat widget", () => {
  assert.match(read("app/layout.tsx"), /<ChatWidget \/>/)
  assert.match(read("app/globals.css"), /@keyframes chatSlideIn/)
  assert.doesNotMatch(read("components/chat-widget.tsx"), /dangerouslySetInnerHTML=/)
})

test("the chat announces replies and keeps its contrast and short-screen layout", () => {
  const widget = read("components/chat-widget.tsx")
  // The live region sits outside the closed/open branches.
  assert.ok(widget.indexOf('aria-live="polite"') < widget.indexOf("{!isOpen && ("))
  assert.equal(widget.match(/aria-live=/g)?.length, 1)
  assert.match(widget, /Links: \{announcement\.reply\.links/)
  assert.match(widget, /if \(!isOpen\) return\s+return \(\) => setAnnouncement\(null\)/)
  assert.doesNotMatch(widget, /(hover:bg|from)-\[#1abc9c\](?!\/)|bg-\[#1abc9c\] hover:bg/)
  assert.match(widget, /max-height:500px\)\]:flex-nowrap/)
})

test("chat questions get the matching answer", async () => {
  const { getChatReply, CHAT_SUGGESTIONS } = await import("../lib/chat-replies.ts")
  const title = (question: string) => getChatReply(question).title
  assert.equal(title("What is your email?"), "Contact GashoTech")
  assert.equal(title("How much does it cost?"), "Pricing")
  assert.equal(title("Which services do you offer?"), "Our services")
  assert.equal(title("Tell me about AI solutions"), "AI Solutions")
  assert.equal(title("what is cybersecurity"), "Cybersecurity")
  assert.equal(title("Can you automate my invoices?"), "AI Automation")
  assert.equal(title("I was hacked"), "Cybersecurity")
  // The specific topic wins over a broad word in the same question.
  assert.equal(title("I got a phishing email"), "Cybersecurity")
  assert.equal(title("What cybersecurity services do you offer?"), "Cybersecurity")
  assert.equal(title("Can you automate my email replies?"), "AI Automation")
  assert.equal(title("Do you build WhatsApp chatbots?"), "AI Solutions")
  assert.equal(title("Can I pay with M-Pesa?"), "Pricing")
  assert.equal(title("How can I contact you?"), "Contact GashoTech")
  assert.equal(title("Tell me about GashoTech"), "About GashoTech")
  assert.match(getChatReply("Hi, do you build websites?").text, /our team does/)
  assert.match(getChatReply("Can you build a website for my company?").text, /our team does/)
  assert.match(getChatReply("hi").text, /^Hello!/)
  // Words that only contain a keyword must not trigger it.
  assert.match(getChatReply("I paid for training last month").text, /our team does/)
  assert.match(getChatReply("is this thing working").text, /our team does/)
  for (const suggestion of CHAT_SUGGESTIONS) assert.ok(title(suggestion), suggestion)
})

test("chat links open real pages", async () => {
  const { getChatReply } = await import("../lib/chat-replies.ts")
  const { services } = await import("../data/services.ts")
  const slugs = services.map((service) => service.slug)
  for (const question of ["contact", "price", "tender", "services", "security", "automation", "ai", "about us", "zzz"]) {
    for (const { href } of getChatReply(question).links ?? []) {
      if (href.startsWith("mailto:") || href === "/#about") continue
      const slug = href.match(/^\/services\/(.+)$/)?.[1]
      if (slug) assert.ok(slugs.includes(slug), href)
      else assert.ok(existsSync(new URL(`app${href}/page.tsx`, root)), href)
    }
  }
})
