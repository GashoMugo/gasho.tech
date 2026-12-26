# DOX -- app/

**Next.js App Router root — routes, layouts, and server components**

## Purpose

Root of the Next.js App Router. Contains route segments, server components, layouts, API routes, and global metadata (sitemap, robots, RSS feed).

## Ownership

- `api/` — Route handlers (REST endpoints)
- `blogs/` — Blog routes (index, post pages, admin panel, studio) over `data/blogs.json`
- `feed.xml/` — RSS feed route
- `imagine/` — `/imagine`, the four other home page designs (list in `data/imagine.ts`)
- `llms.txt/` — `/llms.txt` route (LLM discovery file)
- `privacy/` — Privacy policy page
- `profile/` — Founder profile page
- `projects/` — Projects showcase pages (grid + detail, from `data/projects.ts`)
- `review/` — Client review form (`/review`, posts to formsubmit.io, no API route) and its noindex `/review/thanks` landing page
- `services/` — Services showcase pages
- `terms/` — Terms of service page
- `thank-you/` — Post-submit landing page for the hero subscribe form (noindex, kept out of the sitemap)

## Local Contracts

- All pages are Server Components by default; mark with `"use client"` only when needed
- Use `next/image` for all images, never raw `<img>` tags
- Sitemap and robots routes are dynamically generated from `data/`
- Page-level metadata goes via `metadata` export, not `<head>`
- Every on-site form `_redirect` URL in `components/` must resolve to a page here (`test/form-redirects.test.ts` enforces it)
- The default theme is dark (`layout.tsx`); a stored choice of light is kept. Do not restyle the existing pages without the owner asking: they prefer the current design.
- Site deployment: Vercel. Git author must be `GashoMugo <denismugo101@gmail.com>` or Vercel deploys will fail.

## Child DOX Index

- [blogs/](./blogs/AGENTS.md) — Blog post dynamic routing
- [feed.xml/](./feed.xml/AGENTS.md) — RSS feed
- [projects/](./projects/AGENTS.md) — Projects showcase (grid + detail, Tier 1 gate)
