import { test } from "node:test"
import assert from "node:assert/strict"
import { execFileSync, spawnSync } from "node:child_process"
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join, relative } from "node:path"
import { fileURLToPath } from "node:url"

/** Dark by default, the /imagine page and the copied designs. Source-level: the repo has no DOM test runner. */

const root = fileURLToPath(new URL("../", import.meta.url))
const read = (path: string) => readFileSync(join(root, path), "utf8")
const walk = (folder: string): string[] =>
  readdirSync(folder, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? walk(join(folder, entry.name)) : [join(folder, entry.name)])

const slugs = ["crew", "one-night", "proof-desk", "order-press"]
const copied = walk(join(root, "public/imagine"))
const text = copied.filter((file) => /\.(html|css|js)$/.test(file))
const pageOf = (slug: string) => read(`public/imagine/${slug}/index.html`)

test("dark is the theme for people who have not chosen one", () => {
  const layout = read("app/layout.tsx")
  assert.match(layout, /<ThemeProvider attribute="class" defaultTheme="dark"/)
  // A forced theme would override the choice of people who picked light.
  assert.doesNotMatch(layout, /forcedTheme|storageKey/)
})

test("IMAGINE sits after PROJECTS in the navigation", async () => {
  const { navItems } = await import("../data/navigation.ts")
  const labels = navItems.map((item) => item.label)
  assert.equal(labels[labels.indexOf("PROJECTS") + 1], "IMAGINE")
  assert.equal(navItems[labels.indexOf("IMAGINE")].href, "/imagine")
})

test("each design has a route, a page and a thumbnail", async () => {
  const { designs } = await import("../data/imagine.ts")
  assert.deepEqual(designs.map((design) => design.slug), slugs)
  const { default: config } = await import("../next.config.ts")
  const rewrites = (await config.rewrites!()) as { source: string; destination: string }[]
  for (const { slug, shot, href } of designs) {
    assert.ok(rewrites.some((rule) => rule.source === href && rule.destination === `${href}/index.html`), href)
    assert.ok(existsSync(join(root, "public", href, "index.html")), href)
    assert.ok(existsSync(join(root, "public", shot.split("?")[0])), slug)
  }
})

test("the designs are noindex with the home page as canonical, and only /imagine is listed", () => {
  for (const slug of slugs) {
    const page = pageOf(slug)
    assert.equal(page.match(/name="?robots/g)?.length, 1, slug)
    assert.match(page, /<meta name="robots" content="noindex">/)
    assert.match(page, /<link rel="canonical" href="https:\/\/gashotech\.com\/">/)
  }
  const sitemap = read("app/sitemap.ts")
  assert.match(sitemap, /\$\{baseUrl\}\/imagine`/)
  assert.doesNotMatch(sitemap, /\/imagine\//)
  assert.doesNotMatch(read("app/imagine/page.tsx"), /robots/)
})

test("no preview wording, pretend form or All versions link is left", () => {
  for (const file of text) {
    const body = readFileSync(file, "utf8")
    const name = relative(root, file)
    assert.doesNotMatch(body, /this is a preview|nothing was sent|all versions/i, name)
    assert.doesNotMatch(body, /<form\b|<input\b|<textarea\b/i, name)
    assert.doesNotMatch(body, /\.\.\//, name)
  }
})

test("each design has the switcher and working ways to get in touch", () => {
  slugs.forEach((slug, index) => {
    const page = pageOf(slug)
    assert.equal(page.match(/class="gt-switch"/g)?.length, 1, slug)
    assert.ok(page.includes(`<a href="/imagine/${slugs[(index + 1) % 4]}">Next design</a>`), slug)
    assert.ok(page.includes('<a href="/imagine">All designs</a>'), slug)
    assert.ok(page.includes('<a href="/">Back to the real site</a>'), slug)
    assert.match(page, /href="\/contact">Go to the contact page/)
    assert.match(page, /href="\/#cosmic-jumbotron">Subscribe on the home page/)
  })
  assert.match(read("components/sections/hero.tsx"), /id="cosmic-jumbotron"/)
})

test("links in the designs are relative and point at real pages and files", async () => {
  const { services } = await import("../data/services.ts")
  const pages = new Set(["/", "/contact", "/blogs", "/tenders", "/imagine",
    ...slugs.map((slug) => `/imagine/${slug}`), ...services.map((service) => `/services/${service.slug}`)])
  for (const slug of slugs) {
    // The canonical tag is the one full address.
    for (const [, , link] of pageOf(slug).replace(/<link rel="canonical"[^>]*>/, "").matchAll(/\b(href|src)=["']?([^"'\s>]+)/g)) {
      assert.doesNotMatch(link, /^https?:\/\/(www\.)?gashotech\.com/, slug)
      if (/^(https?:|mailto:|tel:)/.test(link)) continue
      const path = link.split("#")[0]
      if (path === "") continue
      assert.ok(pages.has(path) || existsSync(join(root, "public", path)), `${slug}: ${link}`)
    }
  }
})

test("only pictures that are used are copied", () => {
  const all = text.map((file) => readFileSync(file, "utf8")).join("\n")
  for (const file of copied.filter((file) => file.endsWith(".webp"))) {
    const name = file.split("/").pop()!
    const template = name.replace(/^crew-[a-z]+-/, "crew-${who}-")
    assert.ok(all.includes(name) || all.includes(template), name)
  }
})

test("character pictures carry job names", () => {
  const jobs = /^crew-(code|lead|content|research|security|orders|paperwork|quality)-(base|wave1|work1)\.webp$/
  for (const file of copied.map((file) => file.split("/").pop()!).filter((name) => name.startsWith("crew-"))) {
    assert.match(file, jobs)
  }
})

test("the designs load nothing from other sites", () => {
  for (const file of text) {
    const body = readFileSync(file, "utf8").replace(/<link rel="canonical"[^>]*>/g, "")
    assert.doesNotMatch(body, /<(script|link|img|iframe)\b[^>]*(src|href)=["']?(https?:)?\/\//i, relative(root, file))
    assert.doesNotMatch(body, /url\(["']?(https?:)?\/\/|@import/i, relative(root, file))
  }
  for (const slug of slugs) assert.match(pageOf(slug), new RegExp(`/imagine/${slug}/fonts\\.css`))
})

test("nothing from the designs loads on the home page", () => {
  for (const file of ["app/page.tsx", "app/layout.tsx", ...walk(join(root, "components/sections")).map((f) => relative(root, f))]) {
    assert.doesNotMatch(read(file), /\/imagine|data\/imagine/, file)
  }
})

test("the sync script rewrites a design, renames characters and can be run again", () => {
  const temp = mkdtempSync(join(tmpdir(), "imagine-"))
  const put = (path: string, body: string) => {
    mkdirSync(dirname(join(temp, path)), { recursive: true })
    writeFileSync(join(temp, path), body)
  }
  try {
    for (const version of ["v1", "v2", "v3", "v4"]) {
      put(`src/${version}/index.html`, `<!doctype html><meta charset=utf-8><meta name=robots content=noindex>` +
        `<link rel=stylesheet href=style.css><script defer src=app.js></script>` +
        `<header><a class=back href=../>All versions</a><a href="https://gashotech.com/blogs">Blog</a></header>` +
        `<img src="../assets/crew-zed-base.webp" alt="Code agent with a laptop">` +
        `<form method="post" class="updates"><input type=email><button class=cta>Subscribe</button></form>` +
        `<section id=contact><form><textarea></textarea><button class="button">Send</button></form></section>`)
      put(`src/${version}/style.css`, `form{display:grid;transform:none}#contact button{width:100%}`)
      put(`src/${version}/app.js`, `// no forms in this preview\nconst who='zed', s=\`../assets/crew-\${who}-work1.webp\`\n` +
        `note.textContent='This is a preview, so nothing was sent.'\n`)
      put(`src/shots/${version}.webp`, version)
    }
    put("src/assets/crew-zed-base.webp", "base")
    put("src/assets/crew-zed-work1.webp", "work")
    put("src/assets/unused.webp", "no")

    const run = () => execFileSync(process.execPath, [join(root, "scripts/sync-imagine.mjs"), join(temp, "src"), "--out", join(temp, "out")])
    const snapshot = () => walk(join(temp, "out")).sort().map((file) => `${relative(temp, file)}\n${readFileSync(file, "utf8")}`)
    run()
    const first = snapshot()
    run()
    assert.deepEqual(snapshot(), first)

    const out = (path: string) => readFileSync(join(temp, "out/public/imagine", path), "utf8")
    const page = out("crew/index.html")
    assert.match(page, /href=\/imagine\/crew\/style\.css/)
    assert.match(page, /href="\/blogs"/)
    assert.match(page, /src="\/imagine\/assets\/crew-code-base\.webp"/)
    assert.match(page, /<gt-form class="updates">.*<a class="cta" href="\/#cosmic-jumbotron">/)
    assert.match(page, /<gt-form><p>.*<a class="button" href="\/contact">/)
    assert.doesNotMatch(page, /<form|All versions|zed/)
    assert.equal(out("crew/style.css"), "gt-form{display:grid;transform:none}#contact gt-form a{width:100%}")
    assert.equal(out("crew/app.js"), "const who='code', s=`/imagine/assets/crew-${who}-work1.webp`\nnote.textContent=''\n")
    assert.equal(out("assets/crew-code-work1.webp"), "work")
    assert.ok(!existsSync(join(temp, "out/public/imagine/assets/unused.webp")))

    // A missing picture stops the run and leaves the last good copy alone.
    rmSync(join(temp, "src/assets/crew-zed-base.webp"))
    const failed = spawnSync(process.execPath, [join(root, "scripts/sync-imagine.mjs"), join(temp, "src"), "--out", join(temp, "out")])
    assert.equal(failed.status, 1)
    assert.deepEqual(snapshot(), first)
  } finally {
    rmSync(temp, { recursive: true, force: true })
  }
})
