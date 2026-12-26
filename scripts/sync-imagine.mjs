#!/usr/bin/env node
/**
 * Copy the four static home page designs into public/imagine/.
 *
 *   node scripts/sync-imagine.mjs [source-folder] [--out repo-folder]
 *
 * The source folder holds v1/ to v4/, assets/ and shots/ (default: ../home-designs).
 * It is only read. public/imagine/ and public/images/imagine/ are rebuilt each run,
 * so do not edit them by hand. The run stops if a design still has a form or
 * preview wording, or points at a file that is not there.
 */
import { createHash } from "node:crypto"
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs"
import { dirname, join, resolve } from "node:path"
import { fileURLToPath } from "node:url"

const DESIGNS = [
  { from: "v1", slug: "crew" },
  { from: "v2", slug: "one-night" },
  { from: "v3", slug: "proof-desk" },
  { from: "v4", slug: "order-press" },
]

// Character pictures are renamed after the job written in their description.
const JOBS = [
  [/\bresearch agent\b/i, "research"],
  [/\bpaperwork agent\b/i, "paperwork"],
  [/\borders and payments agent\b/i, "orders"],
  [/\bsupervisor\b/i, "lead"],
  [/\bcode agent\b/i, "code"],
  [/\bsecurity agent\b/i, "security"],
  [/\bquality agent\b/i, "quality"],
  [/\bcontent agent\b/i, "content"],
]

const args = process.argv.slice(2)
const outFlag = args.indexOf("--out")
const out = outFlag >= 0 ? resolve(args.splice(outFlag, 2)[1]) : resolve(dirname(fileURLToPath(import.meta.url)), "..")
const source = resolve(args[0] ?? join(out, "..", "home-designs"))

const fail = (message) => {
  console.error(`sync-imagine: ${message}`)
  process.exit(1)
}
for (const need of [...DESIGNS.map((d) => `${d.from}/index.html`), "assets", "shots"]) {
  if (!existsSync(join(source, need))) fail(`${join(source, need)} is missing`)
}

const read = (path) => readFileSync(path, "utf8")

/** Old character name -> job name, worked out from the picture descriptions. */
function characterNames() {
  const names = new Map()
  for (const { from } of DESIGNS) {
    for (const [tag] of read(join(source, from, "index.html")).matchAll(/<img\b[^>]*>/g)) {
      const name = tag.match(/assets\/crew-([a-z]+)-/)?.[1]
      const job = name && JOBS.find(([pattern]) => pattern.test(tag.match(/alt="([^"]*)"/)?.[1] ?? ""))?.[1]
      if (job) names.set(name, job)
    }
  }
  return names
}
const names = characterNames()

function renameCharacters(text, file) {
  let result = text.replace(/crew-([a-z]+)-/g, (match, name) => {
    if (!names.has(name)) fail(`${file}: a character picture has no job in any description`)
    return `crew-${names.get(name)}-`
  })
  if (file.endsWith(".js")) {
    for (const [name, job] of names) result = result.replace(new RegExp(`(['"])${name}\\1`, "g"), `$1${job}$1`)
  }
  return result
}

/** The designs' forms never send anything, so each one becomes a link to a form that does. */
function replaceForms(html) {
  return html.replace(/<form\b([^>]*)>([\s\S]*?)<\/form>/g, (_, attributes, inner) => {
    const contact = /<textarea\b/.test(inner)
    const keep = attributes.match(/\bclass=("[^"]*"|'[^']*'|[^\s>]+)/)?.[0] ?? ""
    const button = inner.match(/<button\b[^>]*?\bclass=(?:"([^"]*)"|([^\s>]+))/)
    const look = button ? (button[1] ?? button[2]) : "button"
    const [text, href, label] = contact
      ? ["Send us a message on our contact page.", "/contact", "Go to the contact page"]
      : ["Get our updates by email.", "/#cosmic-jumbotron", "Subscribe on the home page"]
    return `<gt-form${keep ? ` ${keep}` : ""}><p>${text}</p><a class="${look}" href="${href}">${label}</a></gt-form>`
  })
}

/** Style and script selectors follow the forms to their new element. */
const followForms = (text) => text.replace(/#contact button\b/g, "#contact gt-form a")

function switcher(index) {
  const next = DESIGNS[(index + 1) % DESIGNS.length].slug
  return [
    `<link rel="stylesheet" href="/imagine/switcher.css">`,
    `<details class="gt-switch">`,
    `<summary>Change design</summary>`,
    `<div role="navigation" aria-label="Other designs">`,
    `<a href="/imagine/${next}">Next design</a>`,
    `<a href="/imagine">All designs</a>`,
    `<a href="/">Back to the real site</a>`,
    `</div>`,
    `</details>`,
    `<script src="/imagine/switcher.js" defer></script>`,
    ``,
  ].join("\n")
}

function page(html, { from, slug }, index) {
  let result = replaceForms(html)
  // "All versions" is replaced by the switcher.
  result = result.replace(/<a\b[^>]*\bhref=(["']?)\.\.\/\1(?=[\s>])[^>]*>[\s\S]*?<\/a>/g, "")
  // Links to the live site stay on whatever domain serves the page.
  result = result.replace(/\bhref=(["']?)https?:\/\/(?:www\.)?gashotech\.com(\/[^"'\s>]*)?\1(?=[\s>])/g,
    (_, quote, path) => `href=${quote}${path ?? "/"}${quote}`)
  // The page has no trailing slash, so its own files need full paths.
  result = result.replace(/\b(href|src)=(["']?)([\w-]+\.(?:css|js))\2(?=[\s>])/g, (_, attribute, quote, file) => {
    if (!existsSync(join(source, from, file))) fail(`${from}/index.html points at ${file}, which is not there`)
    return `${attribute}=${quote}/imagine/${slug}/${file}${quote}`
  })
  result = result.replace(/<meta\b[^>]*\bname=["']?robots\b[^>]*>\n?/gi, "")
  result = result.replace(/<meta\b[^>]*\bcharset=[^>]*>/i,
    (charset) => `${charset}<meta name="robots" content="noindex"><link rel="canonical" href="https://gashotech.com/">`)
  if (!result.includes('content="noindex"')) fail(`${from}/index.html has no charset tag to put noindex after`)
  if (!/<header\b/.test(result)) fail(`${from}/index.html has no header to put the switcher before`)
  return result.replace(/<header\b/, (header) => switcher(index) + header)
}

const SWITCHER_CSS = `/* Written by scripts/sync-imagine.mjs */
:where(gt-form) { display: block; }
gt-form p { margin: 0 0 .75rem; }
#contact gt-form { align-self: start; }
#contact gt-form a { display: flex; width: 100%; justify-content: center; padding: 15px 26px; text-decoration: none; }
html body footer { padding-bottom: 6rem; }
details.gt-switch { position: fixed; z-index: 90; left: 12px; bottom: calc(12px + env(safe-area-inset-bottom)); margin: 0; padding: 0; font: 600 15px/1.2 system-ui, sans-serif; letter-spacing: 0; text-align: left; transition: opacity .2s; }
details.gt-switch.gt-right { left: auto; right: 12px; }
details.gt-switch.gt-tucked:not([open]):not(:focus-within) { opacity: 0; pointer-events: none; }
details.gt-switch > summary { box-sizing: border-box; display: flex; align-items: center; min-height: 44px; padding: 0 16px; list-style: none; cursor: pointer; border-radius: 99px; border: 1px solid #1abc9c; background: #062420; color: #fff; box-shadow: 0 4px 14px rgb(0 0 0 / .28); }
details.gt-switch > summary::-webkit-details-marker { display: none; }
details.gt-switch > div { position: absolute; left: 0; bottom: 52px; display: grid; min-width: 220px; padding: 6px; gap: 2px; border-radius: 14px; border: 1px solid #1abc9c; background: #062420; box-shadow: 0 10px 30px rgb(0 0 0 / .35); }
details.gt-switch.gt-right > div { left: auto; right: 0; }
details.gt-switch a { box-sizing: border-box; display: flex; align-items: center; min-height: 44px; margin: 0; padding: 0 12px; border-radius: 9px; color: #fff; font: inherit; text-decoration: none; white-space: nowrap; }
details.gt-switch a:hover { background: #0e7c67; text-decoration: none; }
details.gt-switch :focus-visible { outline: 3px solid #ffd27a; outline-offset: 2px; }
html:has([aria-controls][aria-expanded="true"]) details.gt-switch { display: none; }
@media (max-width: 600px) { .live .cue { left: 10rem; right: .75rem; } }
@media print { details.gt-switch { display: none; } }
@media (prefers-reduced-motion: reduce) { details.gt-switch { transition: none; } }
`

const SWITCHER_JS = `// Written by scripts/sync-imagine.mjs
// Keeps the design switcher off the page's own buttons and links: it moves to the
// other corner, or steps aside until there is room. Focus always brings it back.
(() => {
  const box = document.querySelector('details.gt-switch')
  if (!box) return
  const pill = box.querySelector('summary')
  const covers = () => {
    const a = pill.getBoundingClientRect()
    return [...document.querySelectorAll('a[href], button, input, textarea, select')].some((el) => {
      if (box.contains(el)) return false
      const b = el.getBoundingClientRect()
      // Very tall links are whole cards: a corner of one is still easy to press.
      return b.width && b.height && b.height < 120 && b.left < a.right && b.right > a.left &&
        b.top < a.bottom && b.bottom > a.top && getComputedStyle(el).visibility !== 'hidden'
    })
  }
  let queued = false
  const place = () => {
    queued = false
    if (box.open) return
    box.classList.remove('gt-right', 'gt-tucked')
    if (!covers()) return
    box.classList.add('gt-right')
    if (covers()) box.classList.add('gt-tucked')
  }
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(place) } }
  addEventListener('scroll', queue, { passive: true })
  addEventListener('resize', queue)
  addEventListener('load', queue)
  setTimeout(queue, 1500)
  queue()
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && box.open) { box.open = false; pill.focus() }
  })
  addEventListener('click', (e) => { if (!box.contains(e.target)) box.open = false })
})()
`

// Build everything in memory first, so a failed run leaves the old copy in place.
const files = new Map([
  ["public/imagine/switcher.css", SWITCHER_CSS],
  ["public/imagine/switcher.js", SWITCHER_JS],
])
const pictures = new Set()
const assetFiles = readdirSync(join(source, "assets"))
const oldName = (file) => {
  const found = [...names].find(([, job]) => file.startsWith(`crew-${job}-`))
  return found ? file.replace(`crew-${found[1]}-`, `crew-${found[0]}-`) : file
}

DESIGNS.forEach((design, index) => {
  const folder = join(source, design.from)
  for (const file of readdirSync(folder).filter((name) => /\.(html|css|js)$/.test(name)).sort()) {
    let text = read(join(folder, file))
    if (file === "index.html") text = page(text, design, index)
    else if (file.endsWith(".css")) text = followForms(text).replace(/(?<![-\w.#])form(?=[\s,{.:>[])(?=[^;{}]*\{)/g, "gt-form")
    else {
      text = followForms(text)
        .replace(/^[ \t]*\/\/[^\n]*\bpreview\b[^\n]*\n/gim, "")
        .replace(/(['"`])(?:(?!\1)[^\\\n]|\\.)*?(?:this is a preview|nothing was sent)(?:(?!\1)[^\\\n]|\\.)*\1/gi, "''")
    }
    text = renameCharacters(text, `${design.from}/${file}`).replaceAll("../assets/", "/imagine/assets/")

    const path = `public/imagine/${design.slug}/${file}`
    if (/this is a preview|nothing was sent/i.test(text)) fail(`${design.from}/${file} still has preview wording`)
    if (/<form\b/i.test(text)) fail(`${design.from}/${file} still has a form`)

    for (const [, picture] of text.matchAll(/\/imagine\/assets\/([\w.-]+(?:\$\{\w+\}[\w.-]*)*)/g)) {
      if (!picture.includes("${")) pictures.add(picture)
      // A name built in the script, such as crew-${who}-work1.webp: take the jobs the script lists.
      else for (const job of names.values()) {
        if (new RegExp(`['"]${job}['"]`).test(text)) pictures.add(picture.replace(/\$\{\w+\}/, job))
      }
    }
    files.set(path, text)
  }
})

for (const picture of [...pictures].sort()) {
  if (!assetFiles.includes(oldName(picture))) fail(`assets/${picture} is used but is not there`)
  files.set(`public/imagine/assets/${picture}`, readFileSync(join(source, "assets", oldName(picture))))
}

// Thumbnails for /imagine. The hash in the address beats the long cache on /images/.
const shots = {}
for (const { from, slug } of DESIGNS) {
  const bytes = readFileSync(join(source, "shots", `${from}.webp`))
  files.set(`public/images/imagine/${slug}.webp`, bytes)
  shots[slug] = `/images/imagine/${slug}.webp?v=${createHash("sha256").update(bytes).digest("hex").slice(0, 8)}`
}
files.set("data/imagine-shots.json", `${JSON.stringify(shots, null, 2)}\n`)

for (const folder of ["public/imagine", "public/images/imagine"]) rmSync(join(out, folder), { recursive: true, force: true })
for (const [path, content] of files) {
  mkdirSync(dirname(join(out, path)), { recursive: true })
  writeFileSync(join(out, path), content)
}
console.log(`sync-imagine: ${DESIGNS.length} designs, ${pictures.size} pictures, ${files.size} files written`)
