/**
 * Contact-form round trip through formsubmit.io (components/sections/contact.tsx).
 *
 * The form is a native POST so it keeps working without JavaScript. formsubmit.io answers a
 * browser submission with a 303 to the `_redirect` value verbatim, which unloads the page, so
 * the success message has to be shown on the way back: the redirect carries `?sent=1`, the
 * Contact section reads it on mount, shows the confirmation, and strips the flag so a reload or
 * a shared link does not show it again. formsubmit.io answers a rejected submission with a 400
 * error body instead of the redirect, so `sent=1` is only reached after an accepted submission.
 *
 * Pure functions only: no window access, so they are unit-testable (test/contact-form.test.ts).
 */

/** Query flag formsubmit.io sends the browser back with after an accepted submission. */
export const CONTACT_SENT_PARAM = "sent"

/** Section anchor the redirect lands on, so the confirmation is on screen. */
export const CONTACT_ANCHOR = "contact"

/** Redirect used when JavaScript has not run (static markup default). */
export const DEFAULT_CONTACT_REDIRECT = `https://gashotech.com/?${CONTACT_SENT_PARAM}=1#${CONTACT_ANCHOR}`

/**
 * Where formsubmit.io should send the browser after an accepted submission: the page the form
 * was submitted from (same origin and path, so www/apex and preview hosts stay put), with the
 * sent flag and the contact anchor. Existing query parameters are kept.
 */
export function contactRedirectUrl(pageHref: string): string {
  const url = new URL(pageHref)
  url.searchParams.set(CONTACT_SENT_PARAM, "1")
  url.hash = CONTACT_ANCHOR
  return url.toString()
}

/** True when the current URL is the post-submission redirect. */
export function isContactSentReturn(search: string): boolean {
  return new URLSearchParams(search).get(CONTACT_SENT_PARAM) === "1"
}

/**
 * The same URL with the sent flag removed (path, other params and hash kept), for
 * `history.replaceState` once the confirmation is showing. Returns a relative URL.
 */
export function stripContactSentParam(pageHref: string): string {
  const url = new URL(pageHref)
  url.searchParams.delete(CONTACT_SENT_PARAM)
  return `${url.pathname}${url.search}${url.hash}`
}
