import { test } from "node:test"
import assert from "node:assert/strict"
import { existsSync, readFileSync } from "node:fs"
import { fileURLToPath } from "node:url"

import { testimonials } from "../data/testimonials.ts"
import {
  REVIEW_CONSENT_TEXT,
  REVIEW_CREDIT_OPTIONS,
  REVIEW_DEFAULT_CREDIT,
  REVIEW_MAX_LENGTH,
  REVIEW_SERVICES,
} from "../data/review-form.ts"

/**
 * The homepage testimonials are real clients' words. They used to sit under
 * invented names, companies and unproven numbers, which reads as fake and is
 * misleading advertising. Attribution is now role + sector + city, and new
 * reviews arrive through the /review form (formsubmit.io, no API route).
 */

const root = fileURLToPath(new URL("..", import.meta.url))
const read = (path: string) => readFileSync(root + path, "utf8")

test("testimonials carry no invented names, companies or unproven numbers", () => {
  assert.equal(testimonials.length, 3)
  const banned = [
    "Ochieng", "Wanjiku", "Kiprop", "Dr.",
    "Nairobi Retail Solutions", "East Africa Financial Services", "HealthTech Africa",
    "70%", "ROI", "first month",
    "completely transformed", "sleep better", "love it", "has our back",
  ]
  for (const t of testimonials) {
    const text = `${t.quote} ${t.author} ${t.title}`
    for (const word of banned) assert.ok(!text.includes(word), `testimonial ${t.id} still contains "${word}"`)
    assert.doesNotMatch(text, /\d+\s*%/, `testimonial ${t.id} quotes a percentage`)
    assert.doesNotMatch(text, /[[\]]/, `testimonial ${t.id} still has an unfilled [bracket] slot`)
  }
})

test("the review form posts to formsubmit.io with the agreed hidden fields", () => {
  const form = read("components/sections/review-form.tsx")
  assert.match(form, /action="https:\/\/formsubmit\.io\/send\/contact@gashotech\.com"/)
  assert.match(form, /method="POST"/)
  assert.match(form, /name="_subject" value="New website review"/)
  assert.match(form, /name="_honey"/, "honeypot field missing")
  assert.doesNotMatch(form, /"use client"/, "the form must work without JavaScript (server component)")
})

test("the review form redirects to a real, unindexed thank-you page", () => {
  const form = read("components/sections/review-form.tsx")
  const redirect = form.match(/name="_redirect" value="([^"]+)"/)
  assert.ok(redirect, "no _redirect field")
  const { hostname, pathname } = new URL(redirect[1])
  assert.equal(hostname, "gashotech.com")
  const page = `app${pathname}/page.tsx`
  assert.ok(existsSync(root + page), `${page} does not exist (404 after submit)`)
  assert.match(read(page), /robots:\s*\{[^}]*index:\s*false/, `${page} must not be indexed`)
})

test("the review form has the spec's fields, consent and length limit", () => {
  assert.deepEqual([...REVIEW_SERVICES], ["AI agents", "Automation", "Cybersecurity", "IT support", "Software"])
  assert.deepEqual([...REVIEW_CREDIT_OPTIONS], ["Full name + company", "First name + initial", "Role and sector only"])
  assert.equal(REVIEW_DEFAULT_CREDIT, "Role and sector only")
  assert.equal(REVIEW_MAX_LENGTH, 600)
  assert.equal(REVIEW_CONSENT_TEXT, "I agree GashoTech may publish this review on its website and social media.")

  const form = read("components/sections/review-form.tsx")
  assert.match(form, /maxLength=\{REVIEW_MAX_LENGTH\}/)
  const consent = form.match(/<input\s+id="review-consent"[^>]*\/>/)
  assert.ok(consent, "consent checkbox missing")
  assert.match(consent[0], /type="checkbox"/)
  assert.match(consent[0], /\brequired\b/, "consent checkbox must be required")
  for (const name of ["name", "company", "role", "service", "review", "credit", "consent"]) {
    assert.match(form, new RegExp(`name="${name}"`), `field "${name}" missing`)
  }
})

test("every review form label points at a control that exists", () => {
  const form = read("components/sections/review-form.tsx")
  const ids = new Set([...form.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]))
  const labels = [...form.matchAll(/htmlFor="([^"]+)"/g)].map((m) => m[1])
  assert.ok(labels.length >= 6, "expected a label for each field")
  for (const target of labels) assert.ok(ids.has(target), `label htmlFor="${target}" has no matching id`)
  // Radio labels use a template id; both sides must use the same template.
  assert.match(form, /id=\{`review-credit-\$\{index\}`\}/)
  assert.match(form, /htmlFor=\{`review-credit-\$\{index\}`\}/)
})

test("/review is linked under the testimonials and listed in the sitemap", () => {
  assert.match(read("components/sections/testimonials.tsx"), /href="\/review"[\s\S]*Worked with us\? Leave a review/)
  assert.match(read("app/sitemap.ts"), /\$\{baseUrl\}\/review`/)
  assert.doesNotMatch(read("app/sitemap.ts"), /\/review\/thanks/)
})
