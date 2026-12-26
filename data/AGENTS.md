# DOX -- data/

**Static data files — blog metadata, navigation, services, testimonials**

## Purpose

Single source of truth for content that lives in JSON/TS but is consumed at build/render time. Avoid hardcoding content in components.

## Ownership

- `blogs.json` — Blog post metadata (schema: slug, title, excerpt, content, author, category, date, image, published). Slugs MUST be unique — a duplicate slug doubles the sitemap entry. `scripts/ingest-blog.mjs` upserts by slug and hard-fails on duplicates. **PUBLIC BY CONSTRUCTION**: this repository is public, so every stored post body is readable unauthenticated at `raw.githubusercontent.com/GashoMugo/gasho.tech/main/data/blogs.json`, and it stays readable in git history. Treat `published: false` as a visibility filter for the site, never as confidentiality: do not store embargoed, personal or otherwise sensitive content here. Server code reads it through `lib/blogs-data.ts` (never from a client component). The admin form has no draft toggle: a new post is published on save, and an edit keeps whatever visibility the stored post already has.
- `services.ts` — Service offerings and descriptions. Optional `internal: true` marks an app-tier service that still resolves at `/services/<slug>` and stays in the sitemap but is hidden from the homepage service cards.
- `navigation.ts` — Site nav structure (consumed by `components/layout/navbar.tsx`). Seven items fit one line from 768 px only with the tighter spacing below `xl`; check the fit after adding or renaming one.
- `imagine.ts` — Name and one line for each design on `/imagine`. `imagine-shots.json` is written by `scripts/sync-imagine.mjs`.
- `projects.ts` — Projects showcase entries plus the Tier 1 + share-link gates (spec: `~/.hermes/SHARED/kenya-projects-pipeline-spec.md`; Release Format v1.1: `~/.hermes/SHARED/gashotech-projects-release-format.md`). `status: "live"` is presented only when every `tier1` check is true; `internal` entries are hidden from the grid, the sitemap and llms.txt, and their detail route 404s without a valid `?k=` share key (only a SHA-256 `shareKeyHash` is stored — never the plaintext key). Never set a `tier1` flag without verified evidence.
  - **Five link slots** — `liveUrl`, `demoVideoUrl`, `githubUrl`, `readmeUrl`, `hosting.url` (`PROJECT_LINK_KINDS`; array order IS render order). Each is either a real absolute http(s) URL or `""`; never a placeholder. `isRenderableUrl()` is the ONLY gate for "is this clickable" (it also refuses credentials-in-authority, markup characters, bidi and zero-width controls), and `validateProjects()` fails the build on a non-empty non-URL value in every state — so "n/a", "TODO", "https://" or a bare path cannot ship.
  - **`projectLinks(project, kinds)`** is the one ordered projection every surface renders: cards pass `CARD_LINK_KINDS` (live, video, repo), the detail page passes the default (all five). Missing slots are simply absent, so the order doubles as the fallback (an unhosted project shows its video demo in the live slot); identical destinations collapse to the highest-priority slot. Never build a project link href in a component.
  - `demoVideoUrl` exists on every entry. It is required on `live` entries (`validateProjects()`); previews may leave it `""` (all four previews do today), and adding a video URL is a data-only edit.
  - Open-source tools (`cline-pass-hermes-bridge`, `kenya-project-research`) are listed like any other project: `preview` with GitHub + README only until a live URL and demo video exist.
- `solutions.ts` — Solutions/use-cases data
- `testimonials.ts` — Real client quotes only. Attribution is role + sector + city unless the client consented to a name (then first name + surname initial, company only with a second yes). Never invent names, companies, numbers or details; `test/testimonials-review.test.ts` guards the old invented ones.
- `review-form.ts` — Options for the `/review` form (services, credit choices, 600-char limit, consent text). Reviews arrive by email via formsubmit.io; nothing auto-publishes, the owner copies a chosen review into `testimonials.ts`.
- `social-links.ts` — Social media links
- `image-prompts.json` — AI image generation prompts for blog visuals
