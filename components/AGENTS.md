# DOX -- components/

**Shared React components — UI building blocks, layouts, effects**

## Purpose

Reusable React components used across routes. Organised by domain (analytics, layout, sections, ui primitives, effects, projects).

## Ownership

- `ui/` — shadcn-style primitive components (buttons, dialogs, forms)
- `layout/` — Header, footer, navigation
- `sections/` — Page sections (hero, services grid, testimonials)
- `projects/` — Projects showcase card + link row (see the Local Contracts below)
- `analytics/` — Tracking and analytics components
- `effects/` — Visual effects (mouse trail, background animations)
- `imagine/` — The "Surprise me" button on `/imagine`
- `chat-widget.tsx` / `chat-widget-wrapper.tsx` — Embedded chat widget

## Local Contracts

- Components use TypeScript strict mode
- `chat-widget.tsx`: the only live region is the screen-reader one that stays mounted while the chat is closed. Fills behind white text or icons are `#0e7c67` or darker (`#1abc9c` is about 2.4:1).
- Path alias: `@/components/*` resolves to this directory
- Use Tailwind CSS classes via `clsx` + `tailwind-merge` (`cn` util in `lib/utils.ts`)
- Icons via `lucide-react`
- `sections/services.tsx` renders only public services — it filters out entries with `internal: true` from `data/services.ts` (app-tier offerings stay reachable via `/services/*`).
- `sections/blogs.tsx` is a **server component** (`app/page.tsx` renders it) and reads `lib/blogs-data`. Do not add `"use client"` to it or import the archive into any client component: that ships every post body to the browser. Interactivity belongs in the client children (`effects/fade-in.tsx`). Guard: `test/blogs-client-bundle.test.ts`.
- `projects/project-card.tsx` owns the `/projects` grid card markup (title, one-liner, then the demo links). The detail hero does **not** render this card — it renders `ProjectLinks` directly — so do not add card-only chrome here expecting it to appear on `/projects/<slug>`.
- `projects/project-links.tsx` is the **only** renderer for a project's links, on both the grid card and the detail hero. It never decides which links exist — it maps whatever `projectLinks()` (`data/projects.ts`) returns, so ordering, fallback (video in the live slot) and destination dedupe stay in the data layer. It always renders its wrapper and reserves `min-h-7`, so a card with no links yet cannot collapse (a reserved minimum: the class sits on the same box as the card's `pt-5`, so an empty row is 28 px and a filled one 40 px). Every anchor opens a new tab with `rel="noopener noreferrer"` and carries an aria-label naming project + destination + new-tab behaviour.
- `sections/contact.tsx` posts natively to formsubmit.io and must not `preventDefault` (formsubmit.io does not let the page read its response from another origin). `_redirect` is React state, set on mount to the current page plus `?sent=1#contact`; never write it in onSubmit, because the re-render resets it. Success is shown when formsubmit.io's 303 brings the user back with `?sent=1`, and the component strips the flag after showing it.
