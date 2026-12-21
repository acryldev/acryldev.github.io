import { Search } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { pageUrl, type DocProject } from '../../lib/docs-core.mjs'
import { search, sectionsOf } from '../../lib/docs-search'

/** The search of one project's pages: type, move with the arrows, Enter goes to the heading, Escape closes. */
export function DocsSearch({ project, onClose }: { readonly project: DocProject; readonly onClose: () => void }) {
  const navigate = useNavigate()
  const sections = useMemo(() => sectionsOf(project), [project])
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const input = useRef<HTMLInputElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const hits = useMemo(() => search(sections, query), [sections, query])

  useEffect(() => { input.current?.focus() }, [])
  useEffect(() => { list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' }) }, [active, hits])

  const go = (index: number) => {
    const hit = hits[index]
    if (!hit) return
    onClose()
    void navigate(`${pageUrl(project, hit.key)}${hit.id ? `#${hit.id}` : ''}`)
  }

  return (
    <div className="pdocs-search-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <div className="pdocs-search" role="dialog" aria-modal="true" aria-label={`Search the ${project.title} documentation`}>
        <div className="pdocs-search-input">
          <Search aria-hidden="true" />
          <input
            ref={input}
            type="search"
            value={query}
            placeholder={`Search ${project.title} docs`}
            aria-label="Search"
            aria-controls="pdocs-results"
            autoComplete="off"
            onChange={(event) => { setQuery(event.target.value); setActive(0) }}
            onKeyDown={(event) => {
              if (event.key === 'ArrowDown') { event.preventDefault(); setActive((at) => Math.min(at + 1, hits.length - 1)) }
              else if (event.key === 'ArrowUp') { event.preventDefault(); setActive((at) => Math.max(at - 1, 0)) }
              else if (event.key === 'Enter') { event.preventDefault(); go(active) }
              else if (event.key === 'Escape') { event.preventDefault(); onClose() }
            }}
          />
          <kbd>Esc</kbd>
        </div>
        <ul ref={list} id="pdocs-results" role="listbox" className="pdocs-results">
          {query.trim() === '' ? <li className="pdocs-hint">Type to search every page: titles, headings and text. Use the arrow keys and Enter.</li> : null}
          {query.trim() !== '' && hits.length === 0 ? <li className="pdocs-hint">Nothing matches "{query}".</li> : null}
          {hits.map((hit, index) => (
            <li key={`${hit.key}#${hit.id}`} role="option" aria-selected={index === active} className={index === active ? 'active' : ''} onMouseMove={() => setActive(index)} onClick={() => go(index)}>
              <strong>{hit.heading}</strong>
              <span className="pdocs-result-page">{hit.id === '' ? `Page · ${hit.key === '' ? 'overview' : hit.key}` : `${hit.pageTitle} · ${hit.key === '' ? 'overview' : hit.key}`}</span>
              <span className="pdocs-result-snippet">{hit.snippet}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
