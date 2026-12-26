import { test } from "node:test"
import assert from "node:assert/strict"
import { existsSync, readFileSync } from "node:fs"

/** Ways for a visitor to get in touch. Source-level checks: the repo has no DOM test runner. */

const root = new URL("../", import.meta.url)
const read = (path: string) => readFileSync(new URL(path, root), "utf8")
const exists = (path: string) => existsSync(new URL(path, root))

test("phone and email on the contact section are links", async () => {
  const { telHref, mailtoHref } = await import("../lib/contact-links.ts")
  const { contactInfo } = await import("../data/social-links.ts")
  for (const phone of contactInfo.phones) assert.match(telHref(phone), /^tel:\+254\d{9}$/)
  assert.equal(mailtoHref(contactInfo.email), `mailto:${contactInfo.email}`)

  const contact = read("components/sections/contact.tsx")
  assert.match(contact, /href=\{telHref\(phone\)\}/)
  assert.match(contact, /href=\{mailtoHref\(contactInfo\.email\)\}/)
})

test("the first screen offers a quote and a call, and subscribe sits in the footer", () => {
  const hero = read("components/sections/hero.tsx")
  assert.match(hero, /href="\/contact"[\s\S]*?Get a quote/)
  assert.match(hero, /href=\{telHref\(contactInfo\.phones\[0\]\)\}/)
  assert.doesNotMatch(hero, /<form/)
  assert.match(read("components/layout/footer.tsx"), /<SubscribeForm \/>/)
})

test("there is no WhatsApp button until a number is set", async () => {
  const { whatsappHref } = await import("../lib/contact-links.ts")
  const { WHATSAPP_NUMBER } = await import("../data/social-links.ts")
  assert.equal(whatsappHref(""), null)
  assert.equal(whatsappHref("254700000000"), "https://wa.me/254700000000")
  assert.match(WHATSAPP_NUMBER, /^([1-9]\d{7,14})?$/, "use international format, digits only, or leave empty")
  for (const file of ["components/sections/hero.tsx", "components/sections/contact.tsx"]) {
    assert.match(read(file), /whatsappHref\(WHATSAPP_NUMBER\)/, file)
    assert.match(read(file), /\{whatsapp && \(/, file)
  }
})

test("a contact button replaces the chat widget", () => {
  assert.equal(exists("components/chat-widget.tsx"), false)
  assert.equal(exists("components/chat-widget-wrapper.tsx"), false)
  assert.match(read("app/layout.tsx"), /<ContactButton \/>/)
  assert.match(read("components/contact-button.tsx"), /href="\/contact"/)
})

test("/contact is a page in the sitemap and /about redirects", async () => {
  assert.ok(exists("app/contact/page.tsx"), "app/contact/page.tsx is missing")
  assert.match(read("app/sitemap.ts"), /\$\{baseUrl\}\/contact`/)
  const { default: config } = await import("../next.config.ts")
  const redirects = await config.redirects!()
  assert.equal(redirects.find((r) => r.source === "/about")?.destination, "/#about")
  assert.match(read("components/sections/about.tsx"), /id="about"/)
})

test("every contact and subscribe field has its own label", () => {
  for (const [file, expected] of [
    ["components/sections/contact.tsx", 3],
    ["components/sections/subscribe-form.tsx", 1],
  ] as const) {
    const source = read(file)
    const controls = [...source.matchAll(/<(?:input|textarea)\b(?![^>]*type="hidden")[\s\S]*?\/>/g)]
    assert.equal(controls.length, expected, `${file}: unexpected number of fields`)
    for (const [tag] of controls) {
      const id = tag.match(/\bid="([^"]+)"/)?.[1]
      assert.ok(id, `${file}: a field has no id: ${tag}`)
      assert.ok(source.includes(`<label htmlFor="${id}"`), `${file}: no label for ${id}`)
    }
  }
})

test("the unused form routes and mail helper are gone", () => {
  for (const file of ["app/api/contact/route.ts", "app/api/subscribe/route.ts", "lib/email.ts"]) {
    assert.equal(exists(file), false, `${file} should be removed`)
  }
})

test("the unused chat route is gone", () => {
  assert.equal(exists("app/api/chat/route.ts"), false)
})

test("the floating contact button stays off the contact page and clear of the footer", () => {
  assert.match(read("components/contact-button.tsx"), /usePathname\(\) === "\/contact"\) return null/)
  assert.match(read("components/layout/footer.tsx"), /<footer[^>]*\bpb-24\b/)
})
