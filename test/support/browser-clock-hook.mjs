/**
 * Test-only: there is no DOM here, so inside use-now.ts alone React's useSyncExternalStore is
 * swapped for one a test can flip from the server snapshot to the browser one, as hydration
 * does. `globalThis.inBrowser` picks the side; `globalThis.clockStore` exposes `subscribe`.
 */
import { register } from "node:module"

register(new URL("./browser-clock-loader.mjs", import.meta.url))
