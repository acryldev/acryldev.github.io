// The /blends store view's state and lists. It reads the same registry/catalog.json the Blends pages already use, so
// categories, placement and screenshots stay in one place; only the URL search and the view's derived lists live here.
import { blendMatchesSearch, type SearchableBlend } from './blend-search'
import type { BlendPlacement, BlendTaxonomyCategory } from './registries'

export type StoreOrigin = 'official' | 'community'
export type OriginFilter = StoreOrigin | 'all'

/** The store's filters, as the address carries them: ?q=&origin=&cat=&sub= (category and subcategory are taxonomy slugs). */
export interface StoreSearch {
  readonly q: string
  readonly origin: OriginFilter
  readonly cat: string
  readonly sub: string
}

export const EMPTY_STORE_SEARCH: StoreSearch = { q: '', origin: 'all', cat: '', sub: '' }

export function readStoreSearch(params: URLSearchParams): StoreSearch {
  const origin = params.get('origin')
  return {
    q: params.get('q') ?? '',
    origin: origin === 'official' || origin === 'community' ? origin : 'all',
    cat: params.get('cat') ?? '',
    sub: params.get('sub') ?? '',
  }
}

/** The address for a filter state, with the defaults left out so the plain /blends URL stays clean. */
export function storeSearchParams(search: StoreSearch): URLSearchParams {
  const params = new URLSearchParams()
  if (search.q.trim() !== '') params.set('q', search.q)
  if (search.origin !== 'all') params.set('origin', search.origin)
  if (search.cat !== '') params.set('cat', search.cat)
  if (search.sub !== '') params.set('sub', search.sub)
  return params
}

export interface PlaceSlugs {
  readonly category: string
  readonly subcategory: string
}

/** A placement's taxonomy addresses, for the ?cat= and ?sub= parameters and the category chips. */
export function placeSlugs(placement: BlendPlacement | undefined, taxonomy: readonly BlendTaxonomyCategory[] = []): PlaceSlugs {
  if (placement === undefined) return { category: '', subcategory: '' }
  const category = taxonomy.find((item) => item.name === placement.category)
  const categorySlug = placement.categorySlug ?? category?.slug ?? ''
  const subcategory = placement.subcategorySlug ?? category?.subs.find((item) => item.name === placement.subcategory)?.slug ?? ''
  return { category: categorySlug, subcategory }
}

export interface Placed<T> {
  readonly entry: T
  readonly placement: BlendPlacement
}

/** The entries that have a taxonomy placement, with it; an entry without one is not shown in the browser until someone places it. */
export function placedEntries<T extends { readonly placement?: BlendPlacement }>(entries: readonly T[]): Placed<T>[] {
  return entries.flatMap((entry) => entry.placement === undefined ? [] : [{ entry, placement: entry.placement }])
}

export interface StoreCategory {
  readonly slug: string
  readonly name: string
  readonly count: number
  readonly subs: readonly { readonly slug: string; readonly name: string; readonly count: number }[]
}

/** The categories the given Blends sit in, in the taxonomy's order, each with its count and its used subcategories. */
export function storeCategories<T extends { readonly origin: StoreOrigin }>(items: readonly Placed<T>[], taxonomy: readonly BlendTaxonomyCategory[]): StoreCategory[] {
  const found = new Map<string, { count: number; subs: Map<string, number> }>()
  for (const { placement } of items) {
    const category = found.get(placement.category) ?? { count: 0, subs: new Map<string, number>() }
    category.count += 1
    if (placement.subcategory !== undefined && placement.subcategory !== '') {
      category.subs.set(placement.subcategory, (category.subs.get(placement.subcategory) ?? 0) + 1)
    }
    found.set(placement.category, category)
  }
  return taxonomy.flatMap((category) => {
    const count = found.get(category.name)
    if (count === undefined) return []
    return [{
      slug: category.slug,
      name: category.name,
      count: count.count,
      subs: category.subs.flatMap((sub) => {
        const n = count.subs.get(sub.name)
        return n === undefined ? [] : [{ slug: sub.slug, name: sub.name, count: n }]
      }),
    }]
  })
}

export interface StoreBlendLike extends SearchableBlend {
  readonly origin: StoreOrigin
}

/** The Blends the filters keep: origin, then category and subcategory, then the search across name, id, description and placement. */
export function filterStoreItems<T extends StoreBlendLike>(items: readonly Placed<T>[], search: StoreSearch, taxonomy: readonly BlendTaxonomyCategory[]): Placed<T>[] {
  const category = taxonomy.find((item) => item.slug === search.cat)
  const sub = category?.subs.find((item) => item.slug === search.sub)
  return items.filter(({ entry, placement }) => {
    if (search.origin !== 'all' && entry.origin !== search.origin) return false
    if (category !== undefined) {
      if (placement.category !== category.name) return false
      if (sub !== undefined && placement.subcategory !== sub.name) return false
    }
    return blendMatchesSearch(entry, placement, search.q)
  })
}

const BLEND_ID = /^[a-z0-9][a-z0-9-]*(\.[a-z0-9][a-z0-9-]*)+$/
const GITHUB_REPO_URL = /^https:\/\/github\.com\/[A-Za-z0-9][A-Za-z0-9-]{0,38}\/[A-Za-z0-9_.-]{1,100}$/

/**
 * The "Run on WebBoxes.ai" link: WebBoxes' New box form reads ?blend=<id> for its catalog Blends (its webbox-prefill.ts) and
 * ?github=<repository> for a community Blend, which it takes from the GitHub repository. Undefined when WebBoxes cannot start it.
 */
export function webboxesStartUrl(entry: {
  readonly id: string
  readonly origin: StoreOrigin
  readonly runtime?: string
  readonly repository?: string
  readonly status?: string
}): string | undefined {
  if (entry.runtime !== 'acrylblends' || entry.status === 'converting') return undefined
  if (entry.origin === 'community') {
    if (entry.repository === undefined || !GITHUB_REPO_URL.test(entry.repository)) return undefined
    return `https://webboxes.ai/dashboard/webboxes?github=${encodeURIComponent(entry.repository)}`
  }
  if (!BLEND_ID.test(entry.id)) return undefined
  return `https://webboxes.ai/dashboard/webboxes?blend=${encodeURIComponent(entry.id)}`
}

/** Control Center's store page: where a visitor goes when the acryl:// link had no handler to open (T111). */
export const CONTROL_CENTER_DOWNLOAD = 'https://acrylblends.github.io/blends/b/acryl.control-center'
/** How long a click on an acryl:// link waits for the browser to hand it to Control Center before the fallback runs. */
export const CONTROL_CENTER_FALLBACK_MS = 3000
const CONTROL_CENTER_ID = /^[a-z0-9][a-z0-9._-]{0,127}$/

/**
 * The "Open in Control Center" link (T111): `acryl://blend/<registry id>`, which Control Center validates against the registry before it shows
 * anything. Undefined when Control Center cannot start the entry (not an acrylblends app, still converting, an id it cannot take, or a
 * Community Blend without a GitHub repository).
 */
export function controlCenterLinkUrl(entry: {
  readonly id: string
  readonly origin: StoreOrigin
  readonly runtime?: string
  readonly repository?: string
  readonly status?: string
}): string | undefined {
  if (entry.runtime !== 'acrylblends' || entry.status === 'converting') return undefined
  if (!CONTROL_CENTER_ID.test(entry.id)) return undefined
  if (entry.origin === 'community' && (entry.repository === undefined || !GITHUB_REPO_URL.test(entry.repository))) return undefined
  return `acryl://blend/${entry.id}`
}

/** What the page needs to watch one protocol launch: the real window and document in the browser, a stub in tests. */
export interface ProtocolLaunchScope {
  readonly onBlur: (listener: () => void) => () => void
  readonly onHidden: (listener: () => void) => () => void
  readonly isActive: () => boolean
  readonly go: (url: string) => void
  readonly setTimer: (fn: () => void, ms: number) => () => void
}

/**
 * After a left click on an acryl:// link: if the browser handed it to Control Center, the page loses focus or becomes hidden and nothing
 * else happens. If the page is still focused after the timeout, no handler took it, so the browser goes to Control Center's download page.
 * Returns a cancel function.
 */
export function armControlCenterFallback(
  scope: ProtocolLaunchScope,
  download: string = CONTROL_CENTER_DOWNLOAD,
  timeoutMs: number = CONTROL_CENTER_FALLBACK_MS,
): () => void {
  let away = false
  let finished = false
  const leave = () => { away = true }
  const stopBlur = scope.onBlur(leave)
  const stopHidden = scope.onHidden(leave)
  const stopTimer = scope.setTimer(() => {
    finished = true
    stopBlur()
    stopHidden()
    if (!away && scope.isActive()) scope.go(download)
  }, timeoutMs)
  return () => {
    if (finished) return
    finished = true
    stopTimer()
    stopBlur()
    stopHidden()
  }
}
