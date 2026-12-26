"use client"

import type { MouseEvent } from "react"

const KEY = "imagine-last"

/** Opens one of the designs at random, never the same one twice in a row. */
export function SurpriseMe({ hrefs }: { hrefs: string[] }) {
  function open(event: MouseEvent<HTMLAnchorElement>) {
    // Leave new-tab clicks to the browser.
    if (event.ctrlKey || event.metaKey || event.shiftKey) return
    event.preventDefault()
    let last: string | null = null
    try {
      last = sessionStorage.getItem(KEY)
    } catch {}
    const choices = hrefs.filter((href) => href !== last)
    const href = choices[Math.floor(Math.random() * choices.length)]
    try {
      sessionStorage.setItem(KEY, href)
    } catch {}
    window.location.assign(href)
  }

  // Without JavaScript the link still opens the first design.
  return (
    <a
      href={hrefs[0]}
      onClick={open}
      className="inline-flex min-h-12 items-center rounded-lg bg-[#0e7c67] px-8 py-3 font-semibold text-white transition-colors hover:bg-[#0b6b57]"
    >
      Surprise me
    </a>
  )
}
