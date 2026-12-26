"use client"

import { useSyncExternalStore } from "react"

const MINUTE = 60_000

function subscribe(onChange: () => void) {
  const id = window.setInterval(onChange, 15_000)
  return () => window.clearInterval(id)
}

/**
 * The visitor's current time, to the minute. The server render and hydration use
 * `renderedAt`; the browser then switches to its own clock, so a page that was built or
 * cached earlier does not keep showing old days-left figures.
 */
export function useNow(renderedAt: string): Date {
  const time = useSyncExternalStore(
    subscribe,
    () => Math.floor(Date.now() / MINUTE) * MINUTE,
    () => new Date(renderedAt).getTime(),
  )
  return new Date(time)
}
