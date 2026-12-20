import { useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ArrowRight, Check, ChevronDown, Copy, Search, SearchX } from 'lucide-react'
import { BLEND_REGISTRY_INDEX, blendPageUrl, blendScreenshotUrl, type BlendEntry, type BlendTaxonomyCategory } from '../lib/registries'
import {
  filterStoreItems,
  placeSlugs,
  placedEntries,
  readStoreSearch,
  storeCategories,
  storeSearchParams,
  webboxesStartUrl,
  type OriginFilter,
  type PlaceSlugs,
  type Placed,
  type StoreCategory,
  type StoreSearch,
} from '../lib/blend-store'
import { PromptCopyButton } from './PromptCopyButton'
import { OpenInControlCenter } from './OpenInControlCenter'
import { CategoryIcon } from './CategoryIcon'

/** How many cards the store shows before "Show more"; a filter or a search starts again at the first page. */
const PAGE_SIZE = 48

const ORIGINS: readonly { readonly value: OriginFilter; readonly label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'official', label: 'Official' },
  { value: 'community', label: 'Community' },
]

const chip = (active: boolean) =>
  `rounded-full border px-3.5 py-1.5 text-sm transition-colors ${
    active
      ? 'border-primary bg-primary text-primary-foreground'
      : 'border-input bg-background text-foreground hover:bg-muted'
  }`

const railItem = (active: boolean) =>
  `flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors ${
    active ? 'bg-muted font-medium text-foreground' : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground'
  }`

/** The store on /blends: origin pills and search on top, categories on the left, the cards on the right. */
export function BlendsStore({ entries, taxonomy }: { readonly entries: readonly BlendEntry[]; readonly taxonomy: readonly BlendTaxonomyCategory[] }) {
  const [params, setParams] = useSearchParams()
  const search = readStoreSearch(params)
  const categoriesRef = useRef<HTMLDetailsElement>(null)
  const storeItems = useMemo(() => placedEntries(entries).sort((a, b) => a.entry.name.localeCompare(b.entry.name)), [entries])

  const change = (patch: Partial<StoreSearch>) => setParams(storeSearchParams({ ...search, ...patch }))
  const originItems = search.origin === 'all' ? storeItems : storeItems.filter(({ entry }) => entry.origin === search.origin)
  const categories = storeCategories(originItems, taxonomy)
  const current = categories.find((category) => category.slug === search.cat)
  const shown = filterStoreItems(storeItems, search, taxonomy)
  const counts: Record<OriginFilter, number> = {
    all: storeItems.length,
    official: storeItems.filter(({ entry }) => entry.origin === 'official').length,
    community: storeItems.filter(({ entry }) => entry.origin === 'community').length,
  }

  // Every filter change starts at the first page; the key resets the limit without an effect.
  const searchKey = `${search.q}\u0000${search.origin}\u0000${search.cat}\u0000${search.sub}`
  const [paging, setPaging] = useState({ key: searchKey, limit: PAGE_SIZE })
  const limit = paging.key === searchKey ? paging.limit : PAGE_SIZE
  const page = shown.slice(0, limit)

  const pickCategory = (slug: string) => {
    change({ cat: slug, sub: '' })
    categoriesRef.current?.removeAttribute('open')
  }
  const pickChip = (slugs: PlaceSlugs) => {
    if (slugs.category !== '') change({ cat: slugs.category, sub: slugs.subcategory })
  }

  return (
    <section id="blends-store" className="border-t border-border">
      <div className="page-width py-12">
        <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="text-2xl font-semibold">Blends store</h2>
            <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted-foreground">Ready-made ACRYL apps to start from. Filter by category, or search by name, id or description.</p>
          </div>
          <a href={BLEND_REGISTRY_INDEX} target="_blank" rel="noreferrer" className="font-mono text-xs text-muted-foreground hover:text-foreground">index.json · {entries.length} {entries.length === 1 ? 'entry' : 'entries'}</a>
        </div>

        <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div role="group" aria-label="Who made it" className="flex flex-wrap gap-2">
            {ORIGINS.map((origin) => (
              <button key={origin.value} type="button" data-test={`blend-store-origin-${origin.value}`} aria-pressed={search.origin === origin.value} onClick={() => change({ origin: origin.value, cat: '', sub: '' })} className={chip(search.origin === origin.value)}>
                {origin.label} ({counts[origin.value]})
              </button>
            ))}
          </div>
          <div className="relative w-full lg:w-80">
            <Search size={15} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              data-test="blend-store-search"
              aria-label="Search Blends"
              value={search.q}
              onChange={(event) => change({ q: event.target.value })}
              placeholder="Search Blends..."
              className="h-10 w-full rounded-full border border-input bg-background pl-9 pr-3 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring"
            />
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[15rem_minmax(0,1fr)]">
          <aside className="min-w-0">
            <details ref={categoriesRef} className="group rounded-xl border border-border bg-card lg:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-4 py-3 text-sm font-semibold [&::-webkit-details-marker]:hidden">
                <span>Categories <span className="font-normal text-muted-foreground">· {current?.name ?? 'All categories'}</span></span>
                <ChevronDown size={16} aria-hidden="true" className="shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
              </summary>
              <div className="border-t border-border p-2">
                <CategoryRail taxonomy={taxonomy} categories={categories} active={search.cat} total={originItems.length} onPick={pickCategory} />
              </div>
            </details>
            <nav aria-label="Categories" className="hidden flex-col gap-0.5 lg:flex">
              <CategoryRail taxonomy={taxonomy} categories={categories} active={search.cat} total={originItems.length} onPick={pickCategory} />
            </nav>
          </aside>

          <div className="flex min-w-0 flex-col gap-4">
            {current && current.subs.length > 0 && (
              <div role="group" aria-label={`Subcategories of ${current.name}`} className="flex flex-wrap gap-2">
                <button type="button" aria-pressed={search.sub === ''} onClick={() => change({ sub: '' })} className={chip(search.sub === '')}>All of {current.name}</button>
                {current.subs.map((sub) => (
                  <button key={sub.slug} type="button" aria-pressed={search.sub === sub.slug} onClick={() => change({ sub: sub.slug })} className={chip(search.sub === sub.slug)}>
                    {sub.name} ({sub.count})
                  </button>
                ))}
              </div>
            )}

            {shown.length === 0 ? <EmptyStore onClear={() => setParams(new URLSearchParams())} /> : (
              <>
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                  {page.map((item) => <StoreCard key={item.entry.id} item={item} taxonomy={taxonomy} onCategory={pickChip} />)}
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-xs text-muted-foreground" data-test="blend-store-showing">Showing {page.length} of {shown.length}</span>
                  {shown.length > page.length && (
                    <button type="button" data-test="blend-store-more" onClick={() => setPaging({ key: searchKey, limit: limit + PAGE_SIZE })} className="rounded-lg border border-input bg-background px-4 py-2 text-sm font-semibold hover:bg-muted">
                      Show more
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

function CategoryRail({ taxonomy, categories, active, total, onPick }: { readonly taxonomy: readonly BlendTaxonomyCategory[]; readonly categories: readonly StoreCategory[]; readonly active: string; readonly total: number; readonly onPick: (slug: string) => void }) {
  return (
    <>
      <button type="button" aria-pressed={active === ''} onClick={() => onPick('')} className={railItem(active === '')}>
        <span>All categories</span><span className="tabular-nums">{total}</span>
      </button>
      {categories.map((category) => (
        <button key={category.slug} type="button" aria-pressed={active === category.slug} onClick={() => onPick(category.slug)} className={railItem(active === category.slug)}>
          <span className="flex min-w-0 items-center gap-2"><CategoryIcon icon={taxonomy.find((entry) => entry.slug === category.slug)?.icon} size={16} /><span className="truncate">{category.name}</span></span><span className="tabular-nums">{category.count}</span>
        </button>
      ))}
    </>
  )
}

function EmptyStore({ onClear }: { readonly onClear: () => void }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border bg-card p-10 text-center">
      <SearchX size={22} aria-hidden="true" className="text-muted-foreground" />
      <p className="text-sm text-muted-foreground">No Blend matches.</p>
      <button type="button" onClick={onClear} className="rounded-lg border border-input bg-background px-4 py-2 text-sm font-semibold hover:bg-muted">Clear the search and filters</button>
    </div>
  )
}

function StoreCard({ item, taxonomy, onCategory }: { readonly item: Placed<BlendEntry>; readonly taxonomy: readonly BlendTaxonomyCategory[]; readonly onCategory: (slugs: PlaceSlugs) => void }) {
  const { entry, placement } = item
  const slugs = placeSlugs(placement, taxonomy)
  const label = placement.subcategory ? `${placement.category} › ${placement.subcategory}` : placement.category
  const href = webboxesStartUrl(entry)
  const detail = blendPageUrl(entry)
  return (
    <article data-test="blend-store-card" data-blend={entry.id} data-version={entry.version} className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-border bg-card transition-colors hover:border-input">
      <a href={detail} target="_blank" rel="noreferrer" aria-label={`Open ${entry.name}`} className="block"><BlendThumb entry={entry} /></a>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="min-w-0 text-xl font-semibold leading-snug tracking-normal">
            <a href={detail} target="_blank" rel="noreferrer" className="hover:underline">{entry.name}</a>
          </h3>
          <StoreOriginBadge origin={entry.origin} />
        </div>
        <p className="truncate font-mono text-xs text-muted-foreground" title={entry.id}>{entry.id}</p>
        <p className="line-clamp-2 min-h-[3rem] text-sm leading-6 text-muted-foreground">{entry.description}</p>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {slugs.category !== ''
            ? <button type="button" title={label} onClick={() => onCategory(slugs)} className="max-w-full min-w-0 truncate rounded bg-muted px-2 py-1 text-left text-foreground/85 hover:bg-border">{label}</button>
            : <span className="rounded bg-muted px-2 py-1 text-foreground/85">{label}</span>}
          <span className="font-mono text-muted-foreground">{entry.version}</span>
        </div>
        <CommandCopy id={entry.id} />
        <PromptCopyButton id={entry.id} name={entry.name} className="w-full" />
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-1">
          <a href={detail} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-sm font-semibold hover:text-accent-foreground">View <ArrowRight size={15} aria-hidden="true" /></a>
          <div className="flex flex-wrap items-center gap-2">
            <OpenInControlCenter entry={entry} />
            {href && <a href={href} target="_blank" rel="noreferrer" className="inline-flex h-9 items-center justify-center rounded-lg bg-primary px-3.5 text-sm font-semibold text-primary-foreground hover:opacity-85">Run on WebBoxes.ai</a>}
          </div>
        </div>
      </div>
    </article>
  )
}

function StoreOriginBadge({ origin }: { readonly origin: BlendEntry['origin'] }) {
  return origin === 'official'
    ? <span className="shrink-0 rounded-full bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground">Official</span>
    : <span className="shrink-0 rounded-full border border-border bg-muted px-2.5 py-1 text-xs font-semibold text-foreground">Community</span>
}

function CommandCopy({ id }: { readonly id: string }) {
  const command = `npm create @acryldev/blends my-app -- --from ${id}`
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard?.writeText(command)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1500)
    } catch {
      // The command is still selectable when the browser refuses clipboard access.
    }
  }
  return (
    <div className="flex min-w-0 items-center gap-1 rounded-md border border-code-border bg-code py-1 pl-2.5 pr-1">
      <code title={command} className="min-w-0 flex-1 py-0.5 font-mono text-[11px] leading-5 text-code-foreground">
        <span className="block whitespace-nowrap">npm create @acryldev/blends my-app --</span>
        <span className="block break-words">--from {id}</span>
      </code>
      <button type="button" onClick={() => void copy()} aria-label={copied ? 'Copied' : `Copy command for ${command}`} title="Copy command" className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-sm text-code-muted hover:bg-code-border hover:text-code-foreground">
        {copied ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
      </button>
    </div>
  )
}

const TINTS = ['var(--spectrum-mid)', 'var(--spectrum-start)', 'var(--spectrum-end)'] as const

/** A stable tint per Blend, so the placeholder letter has a hue of its own without a stylesheet per id. */
function tintFor(id: string): string {
  let hash = 0
  for (const char of id) hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  return TINTS[hash % TINTS.length]!
}

function BlendThumb({ entry }: { readonly entry: BlendEntry }) {
  const [failed, setFailed] = useState(false)
  const src = blendScreenshotUrl(entry)
  const initial = entry.name.trim().charAt(0).toUpperCase() || '?'
  const tint = tintFor(entry.id)
  return (
    <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-border bg-surface">
      <div aria-hidden="true" className="absolute inset-0 flex items-center justify-center" style={{ backgroundColor: `color-mix(in oklab, ${tint} 22%, var(--card))` }}>
        <span className="font-mono text-5xl font-medium" style={{ color: `color-mix(in oklab, var(--foreground) 55%, ${tint})` }}>{initial}</span>
      </div>
      {!failed && src !== '' && <img src={src} alt={`${entry.name}, the first page`} loading="lazy" decoding="async" onError={() => setFailed(true)} className="absolute inset-0 h-full w-full object-cover object-top" />}
    </div>
  )
}
