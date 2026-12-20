import { createElement } from 'react'
import { Shapes } from 'lucide-react'
import type { BlendCategoryIcon } from '../lib/registries'

/** A category's pictogram, drawn from what the Blend registry publishes for it (taxonomy[].icon); this site keeps no list of icons. A category without a readable one gets the neutral icon. */
export function CategoryIcon({ icon, size = 18, className = '' }: { readonly icon: BlendCategoryIcon | undefined; readonly size?: number; readonly className?: string }) {
  if (icon === undefined) return <Shapes size={size} aria-hidden="true" className={`shrink-0 ${className}`} />
  return (
    <svg data-icon={icon.name} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`shrink-0 ${className}`}>
      {icon.nodes.map(([tag, attributes], index) => createElement(tag, { key: index, ...attributes }))}
    </svg>
  )
}
