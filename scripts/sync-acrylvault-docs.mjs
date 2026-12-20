#!/usr/bin/env node
// The two files the acrylvault agent prompt points to are served by this site: https://acryl.dev/acrylvault/install.md and /llms.txt.
// Their one source is the acrylvault repository (docs/install.md and docs/llms.txt on main); this copies them into public/ at build time, so nobody
// copies them by hand and the prompt never points at a page that does not exist. A file that cannot be read stops the build.
// The first prompts were published pointing at /acrylmicrovmts/install.md: the same guide is also served there, so those prompts keep working.
import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const base = process.env.ACRYLMICROVMTS_RAW ?? 'https://raw.githubusercontent.com/acryldev/acrylvault/main'
export const FILES = [
  ['docs/install.md', 'public/acrylvault/install.md'],
  ['docs/llms.txt', 'public/acrylvault/llms.txt'],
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
      for (const path of [target, target.replace('public/acrylvault/', 'public/acrylmicrovmts/')]) {
        await mkdir(dirname(join(root, path)), { recursive: true })
        await writeFile(join(root, path), text)
        console.log(`acrylvault docs: ${source} -> ${path} (${text.length} bytes)`)
      }
    }
  } catch (cause) {
    console.error(`acrylvault docs: ${cause instanceof Error ? cause.message : String(cause)}`)
    process.exit(1)
  }
}
