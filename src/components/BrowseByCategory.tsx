import { ArrowRight } from 'lucide-react'
import { CategoryIcon } from './CategoryIcon'
import { BLEND_REGISTRY_SITE, type BlendTaxonomyCategory } from '../lib/registries'

/** Where a Blend's author publishes it: a pull request to the registry repository, or automatic discovery by its README. */
export const PUBLISH_BLEND_URL = 'https://github.com/acrylblends/acrylblends'

/** The software taxonomy the registry is organized around; a category with no Blend yet is still a real address, and says so. */
export function BrowseByCategory({ taxonomy }: { readonly taxonomy: readonly BlendTaxonomyCategory[] }) {
  if (taxonomy.length === 0) return null
  return (
    <section id="browse-by-category" className="border-t border-border bg-surface" aria-labelledby="taxonomy-heading">
      <div className="page-width py-16">
        <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
          <div className="max-w-3xl">
            <p className="eyebrow">The taxonomy</p>
            <h2 id="taxonomy-heading" className="mt-3 text-3xl font-semibold leading-tight tracking-normal text-foreground md:text-5xl">Browse by category</h2>
            <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground md:text-lg">The registry is organized by what software a Blend is for, not by what is trendy. Most categories have no Blend yet; the address is ready before the first publication.</p>
          </div>
          <a href={PUBLISH_BLEND_URL} target="_blank" rel="noreferrer" className="button secondary shrink-0">Publish here <ArrowRight size={15} aria-hidden="true" /></a>
        </div>
        <div className="mt-10 grid border-l border-t border-border sm:grid-cols-2 lg:grid-cols-4">
          {taxonomy.map((category) => {
            const href = category.page ?? `${BLEND_REGISTRY_SITE}/${category.slug}`
            return (
              <a key={category.slug} href={href} data-test="taxonomy-category" data-category={category.slug} className="group border-b border-r border-border bg-background p-5 hover:bg-muted">
                <span className="flex items-center justify-between"><span data-test="category-number" className="font-mono text-[10px] text-muted-foreground">{String(category.number).padStart(2, '0')}</span><CategoryIcon icon={category.icon} size={20} className="text-accent-foreground" /></span>
                <h3 className="mt-5 text-base font-semibold">{category.name}</h3>
                <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-muted-foreground">{category.subs.slice(0, 3).map((sub) => sub.name).join(' · ')}</p>
                <ArrowRight size={14} aria-hidden="true" className="mt-4 transition-transform group-hover:translate-x-1" />
              </a>
            )
          })}
        </div>
      </div>
    </section>
  )
}
