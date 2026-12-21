/**
 * Options for the /review form (components/sections/review-form.tsx).
 *
 * Submissions go to contact@gashotech.com through formsubmit.io, the same
 * service the contact and subscribe forms use: no API route, no keys, no
 * database. Nothing is published automatically; the owner picks a review and
 * adds it to data/testimonials.ts with the credit the client chose.
 */
export const REVIEW_MAX_LENGTH = 600

export const REVIEW_SERVICES = ["AI agents", "Automation", "Cybersecurity", "IT support", "Software"] as const

export const REVIEW_CREDIT_OPTIONS = [
  "Full name + company",
  "First name + initial",
  "Role and sector only",
] as const

/** Pre-selected credit: the option that discloses the least. */
export const REVIEW_DEFAULT_CREDIT: (typeof REVIEW_CREDIT_OPTIONS)[number] = "Role and sector only"

export const REVIEW_CONSENT_TEXT = "I agree GashoTech may publish this review on its website and social media."
