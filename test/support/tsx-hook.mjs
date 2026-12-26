/**
 * Test-only: lets `node --test` import the real `.tsx` pages and components, so a test can
 * render a page to HTML. `next/link` is stubbed as a plain anchor.
 */
import { register } from "node:module"

register(new URL("./tsx-loader.mjs", import.meta.url))
