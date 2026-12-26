import { existsSync, readFileSync, statSync } from "node:fs"
import { fileURLToPath, pathToFileURL } from "node:url"
import ts from "typescript"

const ROOT = pathToFileURL(`${process.cwd()}/`)
const SUFFIXES = ["", ".ts", ".tsx", ".js"]

const isFile = (url) => existsSync(fileURLToPath(url)) && statSync(fileURLToPath(url)).isFile()

export async function resolve(specifier, context, nextResolve) {
  if (specifier === "next/link") return { url: 'data:text/javascript,export default "a"', shortCircuit: true }
  const local = specifier.startsWith("@/")
    ? new URL(specifier.slice(2), ROOT)
    : specifier.startsWith(".") && !context.parentURL?.includes("/node_modules/")
      ? new URL(specifier, context.parentURL)
      : null
  if (local) {
    for (const suffix of SUFFIXES) {
      const candidate = new URL(`${local.href}${suffix}`)
      if (isFile(candidate)) return { url: candidate.href, shortCircuit: true }
    }
  }
  return nextResolve(specifier, context)
}

export async function load(url, context, nextLoad) {
  if (!url.endsWith(".tsx")) return nextLoad(url, context)
  const { outputText } = ts.transpileModule(readFileSync(fileURLToPath(url), "utf8"), {
    compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  })
  return { format: "module", source: outputText, shortCircuit: true }
}
