import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"

import {
  CONTACT_SENT_PARAM,
  DEFAULT_CONTACT_REDIRECT,
  contactRedirectUrl,
  isContactSentReturn,
  stripContactSentParam,
} from "../lib/contact-form.ts"

/**
 * Issue #82: the contact form posted to formsubmit.io and the user came back to the home page
 * with no confirmation, because nothing ever set the "success" state. The fix sends the user
 * back with `?sent=1#contact` and the Contact section shows "Message sent successfully!" when it
 * sees that flag. These tests pin both halves of that round trip.
 */

test("redirect returns to the submitting page with the sent flag and the contact anchor", () => {
  assert.equal(contactRedirectUrl("https://gashotech.com/"), "https://gashotech.com/?sent=1#contact")
  // www / preview hosts stay on their own origin instead of bouncing to the apex.
  assert.equal(
    contactRedirectUrl("https://www.gashotech.com/#services"),
    "https://www.gashotech.com/?sent=1#contact",
  )
  assert.equal(
    contactRedirectUrl("https://gasho-tech-git-x.vercel.app/?utm_source=x"),
    "https://gasho-tech-git-x.vercel.app/?utm_source=x&sent=1#contact",
  )
})

test("redirect is idempotent: a second submission does not stack flags", () => {
  const once = contactRedirectUrl("https://gashotech.com/")
  assert.equal(contactRedirectUrl(once), once)
})

test("the no-JS default redirect is itself a sent-return URL", () => {
  assert.ok(isContactSentReturn(new URL(DEFAULT_CONTACT_REDIRECT).search))
  assert.equal(new URL(DEFAULT_CONTACT_REDIRECT).hash, "#contact")
  assert.equal(new URL(DEFAULT_CONTACT_REDIRECT).origin, "https://gashotech.com")
})

test("only the exact sent flag counts as a return from a submission", () => {
  assert.equal(isContactSentReturn("?sent=1"), true)
  assert.equal(isContactSentReturn("?utm_source=x&sent=1"), true)
  assert.equal(isContactSentReturn(""), false)
  assert.equal(isContactSentReturn("?sent=0"), false)
  assert.equal(isContactSentReturn("?sent"), false)
  assert.equal(isContactSentReturn("?unsent=1"), false)
})

test("stripping the flag keeps path, other params and the anchor", () => {
  assert.equal(stripContactSentParam("https://gashotech.com/?sent=1#contact"), "/#contact")
  assert.equal(stripContactSentParam("https://gashotech.com/?utm_source=x&sent=1#contact"), "/?utm_source=x#contact")
  assert.equal(stripContactSentParam("https://gashotech.com/"), "/")
  assert.equal(isContactSentReturn(new URL(stripContactSentParam("https://gashotech.com/?sent=1"), "https://gashotech.com").search), false)
})

test("the Contact section is wired to the round trip", () => {
  // Source-level guard (the repo has no DOM test runner): the component must set the success
  // state from the sent flag, point formsubmit.io back at it, and keep the success message.
  const src = readFileSync(new URL("../components/sections/contact.tsx", import.meta.url), "utf8")
  assert.match(src, /isContactSentReturn\(window\.location\.search\)\)\s*\{[^}]*setStatus\("success"\)/)
  assert.match(src, /setRedirectUrl\(contactRedirectUrl\(window\.location\.href\)\)/)
  assert.match(src, /useState\(DEFAULT_CONTACT_REDIRECT\)/)
  assert.match(src, /name="_redirect" value=\{redirectUrl\}/)
  // Writing the hidden input's DOM value in onSubmit does not survive: the setStatus re-render
  // resets it before the browser collects the fields (seen in a real browser on the preview).
  assert.doesNotMatch(src, /\.value\s*=\s*contactRedirectUrl/)
  assert.match(src, /Message sent successfully!/)
  assert.equal(CONTACT_SENT_PARAM, "sent")
})
