// The fields both acrylblends.github.io and acryl.dev match a search against for a Blend: name, id, description, the publisher's
// category and the taxonomy it sits in. Kept the same on both sites so a search like "music" finds the same Blends on each.

export interface SearchableBlend {
  readonly id: string
  readonly name: string
  readonly description?: string
  readonly category?: string
}

export interface SearchPlacement {
  readonly category: string
  readonly subcategory?: string
}

/** One lower-case string with everything a search looks at for a Blend. */
export function blendSearchText(entry: SearchableBlend, placement?: SearchPlacement): string {
  return [entry.name, entry.id, entry.description, entry.category, placement?.category, placement?.subcategory]
    .filter((value): value is string => typeof value === 'string' && value !== '')
    .join(' ')
    .toLowerCase()
}

/** Whether a Blend matches a search text; an empty search matches every Blend. */
export function blendMatchesSearch(entry: SearchableBlend, placement: SearchPlacement | undefined, query: string): boolean {
  const needle = query.trim().toLowerCase()
  return needle === '' || blendSearchText(entry, placement).includes(needle)
}
