import shots from "./imagine-shots.json" with { type: "json" }

/**
 * The four other home page designs shown on /imagine. The pages themselves are
 * static copies in public/imagine/, written by scripts/sync-imagine.mjs.
 */
export const designs = [
  {
    slug: "crew",
    name: "The Crew",
    line: "Meet our cartoon helpers and hand one of them a job.",
  },
  {
    slug: "one-night",
    name: "One Night",
    line: "Scroll from late night to sunrise over Nairobi.",
  },
  {
    slug: "proof-desk",
    name: "The Proof Desk",
    line: "Flick through our products like photos on a desk.",
  },
  {
    slug: "order-press",
    name: "The Order Press",
    line: "Watch messy messages come out as tidy records.",
  },
].map((design) => ({
  ...design,
  href: `/imagine/${design.slug}`,
  shot: shots[design.slug as keyof typeof shots],
}))
