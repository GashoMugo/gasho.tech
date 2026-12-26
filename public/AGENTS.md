# DOX -- public/

**Static assets served at the site root**

- `images/` — site images, served at `/images/` with a one year cache.
- `imagine/` — four static home page designs, served at `/imagine/<name>` by rewrites in `next.config.ts`. They share no CSS, header, footer, chat or analytics with the site.

## Designs (`imagine/`, `images/imagine/`)

- Both folders and `data/imagine-shots.json` are written by `node scripts/sync-imagine.mjs [source-folder]`. Never edit them by hand: change the source (kept outside this repository, default `../home-designs`) and run it again, then `npm test`.
- The pages stay `noindex`, canonical to the home page and out of the sitemap.
- They have no forms: contact goes to `/contact`, updates to the subscribe form on the home page.
- Character pictures and script keys are named by job.
