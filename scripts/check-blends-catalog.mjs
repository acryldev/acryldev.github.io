#!/usr/bin/env node
// Fails the build when the Blends catalog both sites read cannot be read or is not the list acryl.dev understands.
// The catalog is the registry's generated registry/catalog.json; BLENDS_CATALOG_URL overrides the address for local checks.
import { pathToFileURL } from 'node:url'

export const CATALOG_URL = 'https://acrylblends.github.io/registry/catalog.json'
const REQUIRED = ['id', 'name', 'kind', 'version', 'path', 'license', 'description']

/** Why a catalog document is not one this site reads, or undefined when it is. */
export function catalogProblem(document) {
  if (typeof document !== 'object' || document === null || Array.isArray(document)) return 'not a JSON object'
  if (document.formatVersion !== 1 || !Array.isArray(document.entries)) return 'not a catalog: formatVersion 1 with an entries list is required'
  if (document.entries.length === 0) return 'the catalog lists no Blends'
  const ids = new Set()
  for (const [index, entry] of document.entries.entries()) {
    if (typeof entry !== 'object' || entry === null || Array.isArray(entry)) return `entry ${index} is not an object`
    for (const field of REQUIRED) {
      if (typeof entry[field] !== 'string' || entry[field].trim() === '') return `entry ${index} has no ${field}`
    }
    if (!/^blends\/[^/]+$/.test(entry.path)) return `${entry.id} has a path outside blends/: ${entry.path}`
    if (ids.has(entry.id)) return `duplicate id ${entry.id}`
    ids.add(entry.id)
    if (entry.origin !== undefined && entry.origin !== 'official' && entry.origin !== 'community') return `${entry.id} has an unknown origin: ${String(entry.origin)}`
    if (entry.placement !== undefined && entry.placement !== null && (typeof entry.placement !== 'object' || typeof entry.placement.category !== 'string' || entry.placement.category === '')) return `${entry.id} has a malformed placement`
  }
  return undefined
}

/** The catalog document from url; throws when it cannot be fetched or read as JSON. */
export async function fetchCatalog(url, fetchImpl = fetch) {
  const response = await fetchImpl(url, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(20_000) })
  if (!response.ok) throw new Error(`${url} answered ${response.status}`)
  return response.json()
}

/** The catalog from url; throws with a clear reason when it cannot be read, is empty or malformed. */
export async function checkCatalog(url = CATALOG_URL, fetchImpl = fetch) {
  const document = await fetchCatalog(url, fetchImpl)
  const problem = catalogProblem(document)
  if (problem !== undefined) throw new Error(`${url}: ${problem}`)
  return document
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const url = process.env.BLENDS_CATALOG_URL ?? CATALOG_URL
  try {
    const document = await checkCatalog(url)
    console.log(`blends catalog: ${document.entries.length} Blends readable from ${url}`)
  } catch (cause) {
    console.error(`blends catalog check failed: ${cause instanceof Error ? cause.message : String(cause)}`)
    process.exit(1)
  }
}
