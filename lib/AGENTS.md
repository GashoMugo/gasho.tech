# DOX -- lib/

**Shared library code — utilities, API clients, auth helpers**

## Purpose

Cross-cutting helpers: API integrations, validation schemas, utility functions, auth wrappers. Importable from any route or component.

## Ownership

- `admin-client.ts` — browser-side admin session helpers (localStorage token, refresh)
- `auth.ts` — admin session signing/verification (`BLOG_ADMIN_PASSWORD` + `BLOG_SESSION_SECRET`); fail-closed
- `blogs.ts` — `BlogPost` type and pure helpers (`latestPublishedPosts`). NO data import: importable from client and server alike
- `blogs-data.ts` — **server-only** access to the build-time `data/blogs.json` snapshot. Never import it from a `"use client"` module: it bundles the whole archive (every body, drafts included) into a public chunk. Guarded by `test/blogs-client-bundle.test.ts`
- `draft-markdown.ts` — pure parser for the markdown subset tender-finder's drafter emits (bullets with continuation lines, `- [ ]` task items, pipe tables, `>` quotes, `**bold**`) into a block AST. Rendered only by `components/tenders/draft-markdown.tsx` as React elements — draft text comes from third-party tender notices, so it must never reach `dangerouslySetInnerHTML`. No `node:*` imports (a component imports it). Guard: `test/draft-markdown.test.ts`, including a pass over every draft in the shipped snapshot
- `email.ts` — Email service integration
- `escape.ts` — output escaping for sinks React does not escape: `xmlText()` / `xmlCdata()` for the RSS feed and **`safeJsonLd()` — the single serializer for every `<script type="application/ld+json">` sink** (`app/layout.tsx`, `app/blogs/[slug]`, `app/projects/[slug]`, `app/services/[slug]`). It escapes `<`, U+2028 and U+2029 and degrades `undefined` to `null`, so an author-supplied value containing `</script>` cannot close the element. Never pipe raw `JSON.stringify` into `dangerouslySetInnerHTML`. Guard: `test/json-ld.test.ts`
- `github.ts` — GitHub API client (commit/read `data/blogs.json` for publishing)
- `studio-api.ts` — Internal studio API client
- `utils.ts` — `cn()` and other generic utilities
- `validations.ts` — Zod schemas for form validation
