# DOX -- app/projects/

**Projects showcase — card grid and per-project detail pages**

Renders the GashoTech project showcase from `data/projects.ts`. `/projects` lists every
public entry (live cards + preview teasers); `/projects/[slug]` is the per-project detail
page, rendered per request (the share-link gate reads `?k=` at request time).

## Local Contracts

- Source of truth: `data/projects.ts` (DO NOT duplicate project content here)
- Visibility is decided in the data layer, never in the page: `publicProjects()` for the grid,
  `liveProjects()` for the sitemap and llms.txt, `isShareGated()` / `verifyShareKey()` for the
  detail route (share-gated entries 404 without a valid `?k=`), `notFound()` for unknown slugs
- Release Format v1.1 (§2 rule 3): public copy is complete or absent — the detail page shows
  only the problem, workflow steps, agent architecture summary and links. Never render the
  Tier 1 checklist, `tier1Notes`, "X of 12" badges or status footers
- Card contract: a live card shows exactly title, one-liner and the three card links — Live
  demo, Video demo, GitHub (`CARD_LINK_KINDS`). Hosting and README are detail-page-only slots
  (`PROJECT_LINK_KINDS`): a card's hosting page is almost always the live demo's own
  destination, so a fourth card link would duplicate the first. An unhosted entry shows its
  video demo where the live demo would be; identical destinations collapse to the
  higher-priority slot, so a card never renders two links to one page. A preview teaser adds a
  "Preview" badge and shows links as available; internal entries get no card
- `components/projects/project-card.tsx` holds the `/projects` grid card markup; the detail
  hero does NOT render the card — it renders `components/projects/project-links.tsx` directly.
  That component is the **only** link renderer on both surfaces: new tab +
  `rel="noopener noreferrer"`, an aria-label naming the project, the destination and the
  new-tab behaviour, and a `min-h-7` reserved line so a card whose links are still empty does
  not collapse (a reserved minimum, not an exact match with a filled row)
- Tier 1 gate: an entry is presented as live only when `status === "live"` AND every `tier1`
  check is true (`isLiveProject()` / `effectiveStatus()`). Never render a "Live" badge from
  `status` alone — a downgraded entry must not look live
- Tier 1 flags are set from verified evidence. A check that cannot be demonstrated stays
  `false`, and `tier1Notes` says whether it is missing or merely unverified (internal truth —
  never public)
- Slugs are URL-safe, lowercase, hyphenated, and immutable once published
- Each detail page exposes canonical + OpenGraph/Twitter metadata plus SoftwareApplication and
  BreadcrumbList JSON-LD, matching the `services/[slug]` pattern, serialized through
  `safeJsonLd()` (`lib/escape.ts`, never raw `JSON.stringify`); share-gated pages carry
  `noindex` robots metadata
- Links are gated by `isRenderableUrl()`, never by emptiness: every one of the five slots is
  either a real absolute http(s) URL or `""`, and only the first renders. `validateProjects()`
  fails the build on a non-empty non-URL value in any state, so a placeholder ("n/a", "TODO",
  "https://", a bare path) or a hostile URL can never ship as a dead `<a>`

## Verification

- `npm run build` — fails when a required `Project` field is missing from an entry (a live
  entry with an empty `liveUrl` / `githubUrl` / `readmeUrl` / `demoVideoUrl` also fails)
- `npm run check:tier1-gate` — failing-case guard for the Tier 1 and share-link gates
- `npm test` — `test/project-links.test.ts` proves link order, video fallback, repo-only,
  nothing-at-all, placeholder/hostile-URL rejection, dedupe, aria labels and the shipped data;
  `test/projects-grid.test.ts` pins the grid inventory and order (a new public entry must be
  added there) and keeps the open-source tool previews out of the sitemap and llms.txt
- After deploy: `/projects` and `/projects/<slug>` return 200 for public entries; an
  `internal` slug returns 404 without a valid share key and is absent from `sitemap.xml` and
  llms.txt
