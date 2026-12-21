import type { DocProject } from './docs-core.mjs'
import { stripInline } from './docs-core.mjs'

/** One place a search can land: a section of a page, from its heading to the next. */
export interface Section {
  key: string
  pageTitle: string
  heading: string
  id: string
  /** The text of the section, markdown syntax removed, in the case it was written. */
  text: string
  lower: string
  headingLower: string
  titleLower: string
}

export interface Hit {
  key: string
  pageTitle: string
  heading: string
  id: string
  snippet: string
  score: number
}

/** Every section of every page of a project, split at its headings: the index the search reads. Built once, in the browser, from the project's data. */
export function sectionsOf(project: Pick<DocProject, 'pages'>): Section[] {
  const out: Section[] = []
  for (const page of project.pages) {
    const lines = page.markdown.split(/\r?\n/)
    const headings = page.headings
    // the heading lines are found again in order, so a section's text is what lies between two of them
    let at = 0
    const starts: number[] = []
    let fence = ''
    lines.forEach((line, index) => {
      const fenceMatch = /^\s{0,3}(`{3,}|~{3,})/.exec(line)
      if (fenceMatch) fence = fence === '' ? fenceMatch[1]![0]! : fence === fenceMatch[1]![0] ? '' : fence
      if (fence === '' && !fenceMatch && at < headings.length && /^\s{0,3}#{1,6}\s/.test(line) && stripInline(line.replace(/^\s{0,3}#{1,6}\s+/, '').replace(/\s*#*\s*$/, '')) === headings[at]!.text) {
        starts.push(index)
        at += 1
      }
    })
    const sectionText = (from: number, to: number) => lines.slice(from, to).join('\n').replace(/```[^\n]*\n?/g, '').replace(/^\s{0,3}#{1,6}\s.*$/gm, '').replace(/[|>*_`]/g, ' ').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/\s+/g, ' ').trim()
    const titleLower = page.title.toLowerCase()
    const first = starts[0] ?? lines.length
    out.push({ key: page.key, pageTitle: page.title, heading: page.title, id: '', text: sectionText(0, first), lower: '', headingLower: titleLower, titleLower })
    starts.forEach((start, i) => {
      const heading = headings[i]!
      out.push({ key: page.key, pageTitle: page.title, heading: heading.text, id: heading.id, text: sectionText(start + 1, starts[i + 1] ?? lines.length), lower: '', headingLower: heading.text.toLowerCase(), titleLower })
    })
  }
  for (const section of out) section.lower = section.text.toLowerCase()
  return out
}

const words = (text: string) => text.toLowerCase().match(/[\p{L}\p{N}_-]+/gu) ?? []

/** Whether the letters of `needle` appear in `hay` in order (a typed abbreviation: "qst" for "quick start"). */
function subsequence(needle: string, hay: string): boolean {
  let at = 0
  for (const char of hay) if (char === needle[at] && (at += 1) === needle.length) return true
  return needle.length === 0
}

/** Whether two words differ by at most one letter added, dropped, changed or swapped (a typo). */
function nearly(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false
  if (a === b) return true
  let i = 0
  while (i < a.length && i < b.length && a[i] === b[i]) i += 1
  if (a.length === b.length) return a.slice(i + 1) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2))
  return a.length > b.length ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1)
}

function score(section: Section, token: string): number {
  let best = 0
  if (section.titleLower === token || section.headingLower === token) best = Math.max(best, 40)
  if (section.headingLower.startsWith(token)) best = Math.max(best, 30)
  if (section.headingLower.includes(token)) best = Math.max(best, 22)
  if (section.titleLower.includes(token)) best = Math.max(best, 14)
  if (section.lower.includes(token)) {
    const count = section.lower.split(token).length - 1
    best = Math.max(best, 6 + Math.min(count, 5))
  }
  if (best === 0 && token.length >= 3) {
    if (subsequence(token, section.headingLower)) best = 4
    else if (token.length >= 4 && [...words(section.heading), ...words(section.pageTitle)].some((word) => nearly(word, token))) best = 3
  }
  return best
}

function snippetOf(section: Section, tokens: string[]): string {
  const at = tokens.map((token) => section.lower.indexOf(token)).filter((index) => index >= 0).sort((a, b) => a - b)[0]
  if (at === undefined) return section.text.slice(0, 140)
  const start = Math.max(0, at - 50)
  return `${start > 0 ? '…' : ''}${section.text.slice(start, start + 160)}${start + 160 < section.text.length ? '…' : ''}`
}

/**
 * The sections that match every word typed, best first: a word in a heading counts most, in the page's title next, in the text least; a word that is
 * only an abbreviation of a heading ("qst") or a typo of one of its words still matches, lower. At most `limit` results, one per heading.
 */
export function search(sections: readonly Section[], query: string, limit = 30): Hit[] {
  const tokens = words(query)
  if (tokens.length === 0) return []
  const hits: Hit[] = []
  for (const section of sections) {
    let total = 0
    for (const token of tokens) {
      const got = score(section, token)
      if (got === 0) {
        total = 0
        break
      }
      total += got
    }
    if (total > 0) hits.push({ key: section.key, pageTitle: section.pageTitle, heading: section.heading, id: section.id, snippet: snippetOf(section, tokens), score: total + (section.id === '' ? 2 : 0) })
  }
  return hits.sort((a, b) => b.score - a.score || a.pageTitle.localeCompare(b.pageTitle)).slice(0, limit)
}
