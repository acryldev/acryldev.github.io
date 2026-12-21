#!/usr/bin/env node
// The pictures and films of acryl.dev/acrylvault come from ONE place: docs/assets/site/ on the main branch of the acrylvault repository (its MANIFEST.md lists
// each file with its size and what it shows). They are copied into public/acrylvault/media/ at build time, so the site serves its own copy and nobody
// copies a picture by hand. Never committed. A file that cannot be read stops the build: no page ships with a picture that is not there.
import { existsSync } from 'node:fs'
import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const REPO = process.env.ACRYLVAULT_MEDIA_REPO ?? 'acryldev/acrylvault'
const FOLDER = 'docs/assets/site/'
const MEDIA = /\.(png|jpe?g|webp|svg|mp4|webm)$/i

/**
 * The media files of the folder, from the folder's own MANIFEST.md (one table row per file: its name in backticks, its size, what it shows). It is read from
 * raw.githubusercontent.com, which has no hourly limit per address, unlike GitHub's API: the build Vercel runs itself has no token. Throws when it cannot be
 * read or lists nothing.
 */
export async function listMedia(fetchImpl = fetch) {
  const response = await fetchImpl(`https://raw.githubusercontent.com/${REPO}/main/${FOLDER}MANIFEST.md`, { signal: AbortSignal.timeout(60_000) })
  if (!response.ok) throw new Error(`acrylvault media: ${FOLDER}MANIFEST.md of ${REPO} answered ${response.status}`)
  const files = [...(await response.text()).matchAll(/^\|\s*`([^`/|]+)`\s*\|/gm)].map((match) => match[1]).filter((name) => MEDIA.test(name))
  if (files.length === 0) throw new Error(`acrylvault media: ${FOLDER}MANIFEST.md of ${REPO} lists no files`)
  return [...new Set(files)]
}

async function copy(name, base) {
  const target = join(root, 'public/acrylvault/media', name)
  const response = await fetch(`https://raw.githubusercontent.com/${REPO}/main/${FOLDER}${name}`, { signal: AbortSignal.timeout(120_000) })
  if (!response.ok) throw new Error(`acrylvault media: ${name} answered ${response.status}`)
  await mkdir(dirname(target), { recursive: true })
  await writeFile(target, Buffer.from(await response.arrayBuffer()))
  return base
}

if (import.meta.url === `file://${process.argv[1]}`) {
  try {
    const soft = process.argv.includes('--soft')
    const files = await listMedia()
    const todo = soft ? files.filter((name) => !existsSync(join(root, 'public/acrylvault/media', name))) : files
    for (let i = 0; i < todo.length; i += 6) await Promise.all(todo.slice(i, i + 6).map((name) => copy(name)))
    console.log(`acrylvault media: ${files.length} files (${todo.length} fetched) from ${REPO}`)
  } catch (cause) {
    console.error(cause instanceof Error ? cause.message : String(cause))
    process.exit(1)
  }
}
