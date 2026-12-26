import { test } from "node:test"
import assert from "node:assert/strict"

import {
  CARD_LINK_KINDS,
  effectiveStatus,
  getProject,
  isLiveProject,
  liveProjects,
  projectLinks,
  publicProjects,
} from "../data/projects.ts"

/**
 * What the /projects grid actually lists, in order, and how the two open-source tools
 * (added 2026-12-21) present.
 *
 * The grid sorts newest `publishedAt` first; previews carry no `publishedAt`, so they sort
 * after the dated live flagship and keep their array order (Array.prototype.sort is stable).
 * Pinning the inventory also means a new public entry cannot slip onto the page unnoticed.
 */

const TOOLS = ["cline-pass-hermes-bridge", "kenya-project-research"] as const

test("the grid lists exactly the public entries, live flagship first, previews in data order", () => {
  assert.deepEqual(
    publicProjects().map((project) => project.slug),
    [
      "gt-assist-v2",
      "tender-rfq-finder",
      "icdl-revision-app",
      "cline-pass-hermes-bridge",
      "kenya-project-research",
    ],
  )
})

test("the open-source tools present as previews and stay out of the sitemap and llms.txt", () => {
  const live = liveProjects().map((project) => project.slug)
  for (const slug of TOOLS) {
    const project = getProject(slug)
    assert.ok(project, `${slug} must exist`)
    assert.equal(project.status, "preview", `${slug} must be a preview`)
    assert.equal(effectiveStatus(project), "preview", `${slug} must present as a preview`)
    assert.equal(isLiveProject(project), false, `${slug} must not present as live`)
    assert.ok(!live.includes(slug), `${slug} must not reach the sitemap or llms.txt`)
    assert.equal(project.publishedAt, undefined, `${slug}: a dated preview would outrank the live flagship`)
  }
})

test("the tools' cards show the video before GitHub; the detail page adds the README", () => {
  for (const slug of TOOLS) {
    const project = getProject(slug)
    assert.ok(project)
    const repo = `https://github.com/GashoMugo/${slug}`
    const video = `https://gashotech.com/videos/${slug}.mp4`
    assert.deepEqual(
      projectLinks(project, CARD_LINK_KINDS).map((link) => [link.kind, link.href]),
      [["video", video], ["repo", repo]],
    )
    assert.deepEqual(
      projectLinks(project).map((link) => [link.kind, link.href]),
      [
        ["video", video],
        ["repo", repo],
        ["readme", `${repo}/blob/main/README.md`],
      ],
    )
  }
})
