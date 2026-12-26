const STUB = `export function useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot) {
  globalThis.clockStore = { subscribe }
  return globalThis.inBrowser ? getSnapshot() : getServerSnapshot()
}`

export async function resolve(specifier, context, nextResolve) {
  if (specifier === "react" && context.parentURL?.endsWith("/components/tenders/use-now.ts")) {
    return { url: `data:text/javascript,${encodeURIComponent(STUB)}`, shortCircuit: true }
  }
  return nextResolve(specifier, context)
}
