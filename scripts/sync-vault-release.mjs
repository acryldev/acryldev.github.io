#!/usr/bin/env node
// The installers' list is written beside the site (public/acrylvault/release.json) at every build, and the build runs every 15 minutes, so the page
// does not have to ask GitHub's API from every visitor's browser (it allows 60 questions an hour per network address, and a shared address runs out).
// The first repository whose latest release has installers wins; `npm` says whether the package is published, so the page shows `npx acrylvault up` only
// when it works. A GitHub that cannot be reached leaves no file, and the page then asks for itself.
import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { lastGood } from './last-good.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
export const REPOSITORIES = ['acryldev/acrylvault', 'acryldev/acrylmicrovmts']
export const NPM_PACKAGE = 'acrylvault'
const SUFFIXES = ['mac-arm64.dmg', 'mac-x64.dmg', 'win-x64.exe', 'linux-x64.deb', 'linux-x64.tar.gz']

/** The release document the page reads, from GitHub's latest-release answer; null when it has none of the installers. */
export function releaseDocument(repository, body) {
  const assets = (body?.assets ?? [])
    .filter((asset) => SUFFIXES.some((suffix) => String(asset.name).endsWith(suffix)))
    .map((asset) => ({ name: asset.name, size: asset.size, browser_download_url: asset.browser_download_url }))
  return assets.length === 0 ? null : { repository, tag: body.tag_name ?? '', assets }
}

export async function latest(fetchImpl = fetch, token = process.env.GITHUB_TOKEN, repositories = REPOSITORIES) {
  for (const repository of repositories) {
    const response = await fetchImpl(`https://api.github.com/repos/${repository}/releases/latest`, {
      headers: { Accept: 'application/vnd.github+json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      signal: AbortSignal.timeout(30_000),
    })
    if (response.status === 404) continue
    if (!response.ok) throw new Error(`${repository} answered ${response.status}`)
    const document = releaseDocument(repository, await response.json())
    if (document) return document
  }
  return null
}

/** Whether the package is on the npm registry: true only on a clear yes, false on a clear 404, and a thrown error when npm cannot say. */
export async function npmPublished(fetchImpl = fetch, name = NPM_PACKAGE) {
  const response = await fetchImpl(`https://registry.npmjs.org/${name}`, { headers: { Accept: 'application/vnd.npm.install-v1+json' }, signal: AbortSignal.timeout(30_000) })
  if (response.status === 404) return false
  if (!response.ok) throw new Error(`npm answered ${response.status} for ${name}`)
  return true
}

/** A release document the page can use: installers as a list (maybe empty) and a yes or no for npm. */
export const isReleaseDocument = (value) => Array.isArray(value?.assets) && typeof value?.npm === 'boolean'

if (import.meta.url === `file://${process.argv[1]}`) {
  const target = join(root, 'public/acrylvault/release.json')
  const write = async (value) => {
    await mkdir(dirname(target), { recursive: true })
    await writeFile(target, `${JSON.stringify(value)}\n`)
  }
  try {
    const [document, npm] = await Promise.all([latest(), npmPublished()])
    await write({ ...(document ?? { repository: null, tag: '', assets: [] }), npm })
    console.log(document ? `vault release: ${document.repository} ${document.tag} (${document.assets.length} installers), npm ${npm ? 'published' : 'not published'}` : `vault release: no installers published yet, npm ${npm ? 'published' : 'not published'}`)
  } catch (cause) {
    // GitHub cannot say (its limit is shared by the build machines of a host): the release the live site shows now is the last good one; with none, the page asks for itself
    const previous = await lastGood('/acrylvault/release.json', isReleaseDocument)
    if (previous) {
      await write(previous)
      console.warn(`vault release: ${cause instanceof Error ? cause.message : String(cause)}; kept the live release ${previous.tag || '(none)'}`)
    } else {
      console.warn(`vault release: ${cause instanceof Error ? cause.message : String(cause)}; the page will ask GitHub itself`)
    }
  }
}
