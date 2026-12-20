// The two registries acryl.dev mirrors: Blends from acrylblends.github.io and Cordis plugins from cordisplugins.github.io. The Blends site builds
// `registry/catalog.json` (formatVersion 1) on every deploy from its index, discovered Blends and taxonomy placement, and both sites read that
// same list (this site in the browser at view time), so a new or discovered Blend shows here without a site rebuild. Cordis plugins publish a
// static `index.json`. Unknown fields are ignored and malformed entries are skipped; a different formatVersion is refused.

// VITE_BLENDS_REGISTRY_BASE points a local build or check at another copy of the registry; unset, it is acrylblends.github.io.
export const BLEND_REGISTRY_BASE = (import.meta.env.VITE_BLENDS_REGISTRY_BASE as string | undefined) ?? 'https://acrylblends.github.io/registry/'
export const BLEND_REGISTRY_INDEX = `${BLEND_REGISTRY_BASE}index.json`
/** The generated list both acryl.dev and acrylblends.github.io read: reviewed Blends plus the Blends found in their own repositories, each with its taxonomy placement. */
export const BLEND_REGISTRY_CATALOG = `${BLEND_REGISTRY_BASE}catalog.json`
export const BLEND_REGISTRY_SITE = 'https://acrylblends.github.io/blends'
export const BLEND_REGISTRY_REPO = 'https://github.com/acrylblends'

export const PLUGIN_REGISTRY_INDEX = 'https://cordisplugins.github.io/registry/index.json'
export const PLUGIN_REGISTRY_SITE = 'https://cordisplugins.github.io'
export const PLUGIN_REGISTRY_REPO = 'https://github.com/cordisplugins'

const FORMAT_VERSION = 1

/**
 * What a Blend is for. `acrylblends`: a whole app that `acryl new --from <id>` makes. `acryl`: a starter for the ACRYL app
 * itself, which `acryl new` refuses. Any other value (a runtime this site does not know yet) is kept, and offers no command.
 */
export type BlendRuntime = 'acrylblends' | 'acryl' | 'other'

export type BlendOrigin = 'official' | 'community'

/** Where a Blend sits in the Blends site's taxonomy, from its registry/catalog.json placement. */
export interface BlendPlacement {
  readonly category: string
  readonly categorySlug?: string
  readonly subcategory?: string
  readonly subcategorySlug?: string
  readonly page?: string
  readonly screenshot?: string
}

export interface BlendEntry {
  readonly id: string
  readonly name: string
  readonly kind: string
  readonly version: string
  /** The entry's folder inside the registry, e.g. `blends/acryl.gtd`. */
  readonly path: string
  readonly license: string
  readonly category: string
  readonly description: string
  /** The id of the Blueprint it grew from; absent for a root such as `acryl.blank`. */
  readonly parent?: string
  readonly runtime: BlendRuntime
  readonly origin: BlendOrigin
  /** A discovered Blend found in its own repository: its owner, the tag it is listed at and the create source. */
  readonly publisher?: string
  readonly repository?: string
  readonly ref?: string
  readonly source?: string
  readonly placement?: BlendPlacement
  /** Absolute addresses from the catalog; computed from the path or repository when absent. */
  readonly page?: string
  readonly manifest?: string
  readonly screenshot?: string
  /** A starter for the earlier ACRYL app that is still being converted; no listing offers a way to start from it. */
  readonly status?: 'converting'
}

/** One subcategory in the registry's taxonomy, from the catalog's `taxonomy` list. */
export interface BlendTaxonomySub {
  readonly name: string
  readonly slug: string
  readonly page?: string
}

/** A category's pictogram as the registry publishes it: the shapes of a 24 by 24 outline icon (Lucide's own form). */
export interface BlendCategoryIcon {
  readonly name: string
  readonly nodes: readonly (readonly [string, Readonly<Record<string, string>>])[]
}

/** One category in the registry's taxonomy, in the registry's own order. */
export interface BlendTaxonomyCategory {
  readonly number: number
  readonly name: string
  readonly slug: string
  /** Absent when the registry gave none or an unreadable one: the page draws the neutral icon. */
  readonly icon?: BlendCategoryIcon
  readonly page?: string
  readonly subs: readonly BlendTaxonomySub[]
}

/** The generated catalog both sites read: the entries and the full software taxonomy. */
export interface BlendCatalog {
  readonly entries: readonly BlendEntry[]
  readonly taxonomy: readonly BlendTaxonomyCategory[]
}

export type PluginCompatibility = 'Both' | 'ACRYL' | 'DSH stock'

export interface PluginRelease {
  readonly version: string
  readonly releaseTag?: string
  readonly published?: string
  readonly tarball?: string
  readonly integrity?: string
  /** The stock DSH install command. */
  readonly install?: string
  /** The ACRYL command, `/plugin pull github:owner/repo@version`. */
  readonly acrylPull?: string
}

export interface PluginEntry {
  readonly id: string
  readonly name: string
  readonly description: string
  readonly category: string
  readonly compatibility: PluginCompatibility
  readonly publisher: string
  readonly repo: string
  readonly page: string
  readonly acrylPackage: boolean
  readonly provides: readonly string[]
  readonly consumes: readonly string[]
  /** Present only for a released plugin. */
  readonly release?: PluginRelease
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function text(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() !== '' ? value : undefined
}

function texts(value: unknown): readonly string[] | undefined {
  return Array.isArray(value) && value.every(item => typeof item === 'string') ? value : undefined
}

function https(value: unknown): string | undefined {
  const url = text(value)
  return url?.startsWith('https://') ? url : undefined
}

function entriesOf(document: unknown): readonly unknown[] {
  if (!isRecord(document) || document.formatVersion !== FORMAT_VERSION || !Array.isArray(document.entries)) {
    throw new Error(`not a registry index this site reads (formatVersion ${FORMAT_VERSION} with entries)`)
  }
  return document.entries
}

export function parseBlendEntry(value: unknown): BlendEntry | null {
  if (!isRecord(value)) return null
  const id = text(value.id)
  const name = text(value.name)
  const kind = text(value.kind)
  const version = text(value.version)
  const path = text(value.path)
  const license = text(value.license)
  const description = text(value.description)
  if (!id || !name || !kind || !version || !path || !/^blends\/[^/]+$/u.test(path) || !license || !description) return null
  const parent = text(value.parent)
  const runtime: BlendRuntime = value.runtime === 'acrylblends' || value.runtime === 'acryl' ? value.runtime : 'other'
  const origin: BlendOrigin = value.origin === 'community' ? 'community' : 'official'
  const publisher = text(value.publisher)
  const repository = text(value.repository)
  const ref = text(value.ref)
  const source = text(value.source)
  const listed = isRecord(value.placement) ? value.placement : undefined
  const placementCategory = text(listed?.category)
  const placementCategorySlug = text(listed?.categorySlug)
  const placementSubcategory = text(listed?.subcategory)
  const placementSubcategorySlug = text(listed?.subcategorySlug)
  const placementPage = https(listed?.page)
  const placementScreenshot = https(listed?.screenshot)
  const placement: BlendPlacement | undefined = placementCategory ? {
    category: placementCategory,
    ...(placementCategorySlug ? { categorySlug: placementCategorySlug } : {}),
    ...(placementSubcategory ? { subcategory: placementSubcategory } : {}),
    ...(placementSubcategorySlug ? { subcategorySlug: placementSubcategorySlug } : {}),
    ...(placementPage ? { page: placementPage } : {}),
    ...(placementScreenshot ? { screenshot: placementScreenshot } : {}),
  } : undefined
  // A discovered Blend's blend.yaml may have no metadata.category: its placement is then the category the catalog gives it.
  const category = text(value.category) ?? placement?.category ?? ''
  const page = https(value.page)
  const manifest = https(value.manifest)
  const screenshot = https(value.screenshot)
  const status = value.status === 'converting' ? 'converting' as const : undefined
  return {
    id, name, kind, version, path, license, category, description,
    ...(parent ? { parent } : {}),
    runtime,
    origin,
    ...(publisher ? { publisher } : {}),
    ...(repository ? { repository } : {}),
    ...(ref ? { ref } : {}),
    ...(source ? { source } : {}),
    ...(placement ? { placement } : {}),
    ...(page ? { page } : {}),
    ...(manifest ? { manifest } : {}),
    ...(screenshot ? { screenshot } : {}),
    ...(status ? { status } : {}),
  }
}

const COMPATIBILITY: readonly PluginCompatibility[] = ['Both', 'ACRYL', 'DSH stock']

export function parsePluginEntry(value: unknown): PluginEntry | null {
  if (!isRecord(value)) return null
  const id = text(value.id)
  const name = text(value.name)
  const description = typeof value.description === 'string' ? value.description : undefined
  const category = text(value.category)
  const compatibility = COMPATIBILITY.find(item => item === value.compatibility)
  const publisher = text(value.publisher)
  const repo = https(value.repo)
  const page = https(value.page)
  const provides = texts(value.provides)
  const consumes = texts(value.consumes)
  if (!id || !name || description === undefined || !category || !compatibility || !publisher || !repo || !page || typeof value.acrylPackage !== 'boolean' || !provides || !consumes) return null
  const version = text(value.version)
  const release: PluginRelease | undefined = version ? {
    version,
    ...(text(value.releaseTag) ? { releaseTag: text(value.releaseTag) } : {}),
    ...(text(value.published) ? { published: text(value.published) } : {}),
    ...(https(value.tarball) ? { tarball: https(value.tarball) } : {}),
    ...(text(value.integrity) ? { integrity: text(value.integrity) } : {}),
    ...(text(value.install) ? { install: text(value.install) } : {}),
    ...(text(value.acrylPull) ? { acrylPull: text(value.acrylPull) } : {}),
  } : undefined
  return { id, name, description, category, compatibility, publisher, repo, page, acrylPackage: value.acrylPackage, provides, consumes, ...(release ? { release } : {}) }
}

/** Only the shapes and attributes of a plain outline icon are taken from the registry file: anything else (a script, a link, an event) is dropped. */
const ICON_SHAPES = new Set(['path', 'circle', 'rect', 'line', 'polyline', 'polygon', 'ellipse'])
const ICON_ATTRIBUTES = new Set(['d', 'cx', 'cy', 'r', 'rx', 'ry', 'x', 'y', 'x1', 'x2', 'y1', 'y2', 'width', 'height', 'points'])

export function parseCategoryIcon(raw: unknown): BlendCategoryIcon | undefined {
  if (!isRecord(raw) || typeof raw.name !== 'string' || raw.name === '' || !Array.isArray(raw.nodes)) return undefined
  const nodes = raw.nodes.flatMap((node): BlendCategoryIcon['nodes'] => {
    if (!Array.isArray(node) || typeof node[0] !== 'string' || !ICON_SHAPES.has(node[0])) return []
    const attributes = Object.fromEntries(
      Object.entries(isRecord(node[1]) ? node[1] : {}).filter((entry): entry is [string, string] => ICON_ATTRIBUTES.has(entry[0]) && typeof entry[1] === 'string' && entry[1].length < 4000),
    )
    return [[node[0], attributes]]
  })
  return nodes.length === 0 ? undefined : { name: raw.name, nodes }
}

/** The registry's full software taxonomy from the catalog's `taxonomy` list; malformed categories and subcategories are skipped. */
export function parseBlendTaxonomy(document: unknown): readonly BlendTaxonomyCategory[] {
  if (!isRecord(document) || !Array.isArray(document.taxonomy)) return []
  return document.taxonomy.flatMap((item, index): readonly BlendTaxonomyCategory[] => {
    if (!isRecord(item)) return []
    const name = text(item.name)
    const slug = text(item.slug)
    if (!name || !slug) return []
    const subs = (Array.isArray(item.subs) ? item.subs : []).flatMap((sub): readonly BlendTaxonomySub[] => {
      if (!isRecord(sub)) return []
      const subName = text(sub.name)
      const subSlug = text(sub.slug)
      if (!subName || !subSlug) return []
      const page = https(sub.page)
      return [{ name: subName, slug: subSlug, ...(page ? { page } : {}) }]
    })
    const number = typeof item.number === 'number' && Number.isInteger(item.number) && item.number > 0 ? item.number : index + 1
    const page = https(item.page)
    const icon = parseCategoryIcon(item.icon)
    return [{ number, name, slug, ...(icon ? { icon } : {}), ...(page ? { page } : {}), subs }]
  })
}

export function parseBlendCatalog(document: unknown): BlendCatalog {
  return {
    entries: entriesOf(document).map(parseBlendEntry).filter((entry): entry is BlendEntry => entry !== null),
    taxonomy: parseBlendTaxonomy(document),
  }
}

export function parseBlendIndex(document: unknown): readonly BlendEntry[] {
  return parseBlendCatalog(document).entries
}

export function parsePluginIndex(document: unknown): readonly PluginEntry[] {
  return entriesOf(document).map(parsePluginEntry).filter((entry): entry is PluginEntry => entry !== null)
}

async function fetchIndex(url: string, signal: AbortSignal): Promise<unknown> {
  const response = await fetch(url, { signal, headers: { Accept: 'application/json' } })
  if (!response.ok) throw new Error(`${url} answered ${response.status}`)
  return response.json()
}

export async function fetchBlendCatalog(signal: AbortSignal): Promise<BlendCatalog> {
  return parseBlendCatalog(await fetchIndex(BLEND_REGISTRY_CATALOG, signal))
}

export async function fetchBlendIndex(signal: AbortSignal): Promise<readonly BlendEntry[]> {
  return (await fetchBlendCatalog(signal)).entries
}

export async function fetchPluginIndex(signal: AbortSignal): Promise<readonly PluginEntry[]> {
  return parsePluginIndex(await fetchIndex(PLUGIN_REGISTRY_INDEX, signal))
}

/** Where one file of an entry is served: from the registry for a reviewed Blend, from its own repository at its tag for a discovered one. */
export function blendFileUrl(entry: BlendEntry, file: string): string {
  if (entry.repository && entry.ref) return `${entry.repository.replace(/^https:\/\/github\.com\//, 'https://raw.githubusercontent.com/')}/${encodeURIComponent(entry.ref)}/${file}`
  return `${BLEND_REGISTRY_BASE}${entry.path}/${file}`
}

/** The URL of an entry's `blend.yaml`: in the registry for a reviewed Blend, in its own repository at its tag for a discovered one. */
export function blendManifestUrl(entry: BlendEntry): string {
  if (entry.manifest) return entry.manifest
  return blendFileUrl(entry, 'blend.yaml')
}

/** The first-page screenshot of a Blend, or the conventional screenshot.png when the catalog carries no address. */
export function blendScreenshotUrl(entry: BlendEntry): string {
  return entry.screenshot ?? entry.placement?.screenshot ?? blendFileUrl(entry, 'docs/screenshot.png')
}

/** The Blend's own page on the registry's site. */
export function blendPageUrl(entry: BlendEntry): string {
  return entry.page ?? `${BLEND_REGISTRY_SITE}/b/${encodeURIComponent(entry.id)}`
}

/** The command that creates a new app from a registry Blend, or undefined for a Blend `acryl new` cannot make an app from. */
export function newAppCommand(entry: BlendEntry): string | undefined {
  return entry.runtime === 'acrylblends' ? `npx acryl@latest new my-app --from ${entry.source ?? entry.id}` : undefined
}

/** The taxonomy category a Blend is shown under: its placement from the catalog, else the publisher's own category. */
export function blendCategory(entry: BlendEntry): string {
  return entry.placement?.category ?? entry.category
}

/** The fields a Blend is searched by, the same on acrylblends.github.io: name, id, description, raw category and the taxonomy it sits in. */
export function blendSearchFields(entry: BlendEntry): readonly (string | undefined)[] {
  return [entry.name, entry.id, entry.description, entry.category, entry.placement?.category, entry.placement?.subcategory]
}

/** Whether a Blend matches a search query and an exact category facet; `all` means every category. */
export function blendMatches(entry: BlendEntry, query: string, category = 'all'): boolean {
  if (category !== 'all' && blendCategory(entry) !== category && entry.category !== category) return false
  return matches(blendSearchFields(entry), query, '', 'all')
}

/** Text search over the fields a reader recognizes an entry by, plus one exact-match facet (category or compatibility); `all` means no facet. */
export function matches(fields: readonly (string | undefined)[], query: string, facetValue: string, facet: string): boolean {
  if (facet !== 'all' && facetValue !== facet) return false
  const needle = query.trim().toLocaleLowerCase()
  return needle === '' || fields.some(field => field?.toLocaleLowerCase().includes(needle))
}

/** Distinct values with counts, most common first, then by name. */
export function facetCounts(values: readonly string[]): readonly { readonly value: string; readonly count: number }[] {
  const counts = new Map<string, number>()
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1)
  return [...counts].map(([value, count]) => ({ value, count })).sort((a, b) => b.count - a.count || a.value.localeCompare(b.value))
}
