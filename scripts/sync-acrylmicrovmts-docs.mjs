#!/usr/bin/env node
// The two files the ACRYL Vault agent prompt points to are served by this site: https://acryl.dev/acrylmicrovmts/install.md and /llms.txt.
// Their one source is the engine repository (docs/install.md and docs/llms.txt on main); this copies them into public/ at build time, so nobody
// copies them by hand and the prompt never points at a page that does not exist. A file that cannot be read stops the build.
import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const base = process.env.ACRYLMICROVMTS_RAW ?? 'https://raw.githubusercontent.com/acryldev/acrylmicrovmts/main'
export const FILES = [
  ['docs/install.md', 'public/acrylmicrovmts/install.md'],
  ['docs/llms.txt', 'public/acrylmicrovmts/llms.txt'],
]

/** The text of one source file; throws with the address and the answer when it cannot be read or is empty. */
export async function fetchSource(path, fetchImpl = fetch) {
  const url = `${base}/${path}`
  const response = await fetchImpl(url, { signal: AbortSignal.timeout(30_000) })
  if (!response.ok) throw new Error(`${url} answered ${response.status}`)
  const text = await response.text()
  if (text.trim().length < 40) throw new Error(`${url} is empty`)
  return text
}

if (import.meta.url === `file://${process.argv[1]}`) {
  try {
    for (const [source, target] of FILES) {
      const text = await fetchSource(source)
      await mkdir(dirname(join(root, target)), { recursive: true })
      await writeFile(join(root, target), text)
      console.log(`acrylmicrovmts docs: ${source} -> ${target} (${text.length} bytes)`)
    }
  } catch (cause) {
    console.error(`acrylmicrovmts docs: ${cause instanceof Error ? cause.message : String(cause)}`)
    process.exit(1)
  }
}
