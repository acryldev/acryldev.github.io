import { ArrowLeft, ArrowRight, Bot, Menu, Pencil, Search, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { agentAllUrl, agentPageUrl, editUrl, flatKeys, pageUrl, rawUrl, splitFrontmatter, type DocPage, type DocProject } from '../../lib/docs-core.mjs'
import { DocsMarkdown } from './DocsMarkdown'
import { DocsSearch } from './DocsSearch'
import { DocsSidebar } from './DocsSidebar'

type Load = { readonly state: 'loading' } | { readonly state: 'failed' } | { readonly state: 'ready'; readonly project: DocProject }

const cache = new Map<string, Promise<DocProject>>()

/** A project's documentation as the build wrote it (public/<project>/docs/data.json), read once per page load. */
function loadProject(dataUrl: string): Promise<DocProject> {
  let pending = cache.get(dataUrl)
  if (!pending) {
    pending = fetch(dataUrl).then(async (response) => {
      if (!response.ok || !(response.headers.get('content-type') ?? '').includes('json')) throw new Error(`${dataUrl} answered ${response.status}`)
      return (await response.json()) as DocProject
    })
    pending.catch(() => cache.delete(dataUrl))
    cache.set(dataUrl, pending)
  }
  return pending
}

function useProject(dataUrl: string): Load {
  const [load, setLoad] = useState<Load>({ state: 'loading' })
  useEffect(() => {
    let live = true
    setLoad({ state: 'loading' })
    loadProject(dataUrl).then((project) => { if (live) setLoad({ state: 'ready', project }) }, () => { if (live) setLoad({ state: 'failed' }) })
    return () => { live = false }
  }, [dataUrl])
  return load
}

/**
 * The page's markdown, refreshed from the repository when the page opens: the site is built every few hours at most, the repository changes more often, so
 * the text shown is the repository's own as of now, and the build's copy is what shows until (or when) that answer does not come.
 */
function useFreshMarkdown(project: DocProject, page: DocPage | undefined): string | undefined {
  const [fresh, setFresh] = useState<{ path: string; markdown: string }>()
  useEffect(() => {
    if (!page) return
    const controller = new AbortController()
    fetch(rawUrl(project, page.path), { signal: controller.signal })
      .then((response) => (response.ok ? response.text() : undefined))
      .then((text) => { if (text !== undefined) setFresh({ path: page.path, markdown: splitFrontmatter(text).body }) })
      .catch(() => undefined)
    return () => controller.abort()
  }, [project, page])
  return page && fresh?.path === page.path ? fresh.markdown : undefined
}

/** Moves to the heading a link, a search result or a pasted address names once the page is drawn. */
function useScrollToHash(ready: boolean, key: string, hash: string) {
  useEffect(() => {
    if (!ready) return
    const id = decodeURIComponent(hash.replace(/^#/, ''))
    const target = id ? document.getElementById(id) : null
    if (target) target.scrollIntoView({ block: 'start' })
    else window.scrollTo(0, 0)
  }, [ready, key, hash])
}

interface Outline { id: string; text: string; depth: number }

/** The headings the page really drew, for "On this page", and the one being read. */
function useOutline(article: HTMLElement | null, markdown: string): { items: Outline[]; active: string } {
  const [items, setItems] = useState<Outline[]>([])
  const [active, setActive] = useState('')
  useEffect(() => {
    if (!article) return
    const heads = [...article.querySelectorAll<HTMLElement>('h2[id], h3[id]')]
    setItems(heads.map((head) => ({ id: head.id, text: head.textContent ?? '', depth: head.tagName === 'H2' ? 2 : 3 })))
    if (heads.length === 0 || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]
      if (visible) setActive(visible.target.id)
    }, { rootMargin: '-80px 0px -70% 0px' })
    for (const head of heads) observer.observe(head)
    return () => observer.disconnect()
  }, [article, markdown])
  return { items, active }
}

/**
 * The documentation of one project (acryl.dev/<project>/docs): a sidebar by topic, search over every page, the page, its outline, "Edit on GitHub", the
 * previous and next page, and a link to the same text as plain markdown for agents. The data is the build's copy of the project's README.md and docs/**.
 */
export function ProjectDocs({ dataUrl, projectUrl, agentUrl }: { readonly dataUrl: string; readonly projectUrl: string; readonly agentUrl?: string }) {
  const load = useProject(dataUrl)
  const { '*': splat } = useParams()
  const { hash } = useLocation()
  const key = (splat ?? '').replace(/\/$/, '')
  const [searching, setSearching] = useState(false)
  const [drawer, setDrawer] = useState(false)
  const [article, setArticle] = useState<HTMLElement | null>(null)
  const project = load.state === 'ready' ? load.project : undefined
  const page = project?.pages.find((candidate) => candidate.key === key)
  const fresh = useFreshMarkdown(project ?? { repo: '', branch: 'main', basePath: '', slug: '', title: '', pages: [], tree: [] }, page)
  const markdown = fresh ?? page?.markdown ?? ''
  const { items, active } = useOutline(article, markdown)
  useScrollToHash(page !== undefined, key, hash)

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      const typing = target !== null && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
      if ((event.key === 'k' || event.key === 'K') && (event.metaKey || event.ctrlKey)) { event.preventDefault(); setSearching(true) }
      else if (event.key === '/' && !typing && !event.metaKey && !event.ctrlKey) { event.preventDefault(); setSearching(true) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  useEffect(() => { setDrawer(false) }, [key])
  useEffect(() => {
    if (project && page) document.title = `${page.title} · ${project.title} docs`
  }, [project, page])

  const order = useMemo(() => (project ? flatKeys(project.tree).filter((k) => project.pages.some((p) => p.key === k)) : []), [project])
  const at = order.indexOf(key)
  const previous = at > 0 ? project?.pages.find((p) => p.key === order[at - 1]) : undefined
  const next = at >= 0 ? project?.pages.find((p) => p.key === order[at + 1]) : undefined

  if (load.state === 'loading') return <div className="page-width pdocs-status" role="status">Loading the documentation...</div>
  if (!project) return <div className="page-width pdocs-status" role="alert"><h1>The documentation could not be loaded.</h1><p>Try again in a moment, or <a href={projectUrl}>go back</a>.</p></div>
  const agent = agentUrl ?? agentAllUrl(project)

  return (
    <div className="pdocs">
      <div className="pdocs-bar">
        <div className="page-width pdocs-bar-inner">
          <button type="button" className="pdocs-menu" onClick={() => setDrawer(true)} aria-label="Contents" aria-expanded={drawer}><Menu aria-hidden="true" /> <span>Contents</span></button>
          <Link className="pdocs-title" to={project.basePath}>{project.title} <span>docs</span></Link>
          <button type="button" className="pdocs-searchbtn" onClick={() => setSearching(true)} aria-label="Search the documentation">
            <Search aria-hidden="true" /> <span>Search</span> <kbd>/</kbd>
          </button>
          <a className="pdocs-agent" href={agent} target="_blank" rel="noreferrer" title="The same text as one plain markdown document, for AI agents"><Bot aria-hidden="true" /> <span>For agents</span></a>
        </div>
      </div>

      <div className="page-width pdocs-body">
        {drawer ? <div className="pdocs-scrim" onClick={() => setDrawer(false)} /> : null}
        <aside className={`pdocs-nav${drawer ? ' open' : ''}`}>
          <button type="button" className="pdocs-close" onClick={() => setDrawer(false)} aria-label="Close the contents"><X aria-hidden="true" /></button>
          <DocsSidebar project={project} current={key} />
        </aside>

        <article className="pdocs-article" ref={setArticle}>
          {page ? (
            <>
              <DocsMarkdown project={project} path={page.path}>{markdown}</DocsMarkdown>
              <div className="pdocs-meta">
                <a href={editUrl(project, page.path)} target="_blank" rel="noreferrer"><Pencil aria-hidden="true" /> Edit on GitHub</a>
                <a href={agentPageUrl({ basePath: project.basePath, ...(agentUrl ? { agentBase: agentUrl.replace(/\.md$/, '') } : {}) }, page.key)} target="_blank" rel="noreferrer"><Bot aria-hidden="true" /> This page as markdown</a>
              </div>
              <div className="md-pager">
                {previous ? <Link to={pageUrl(project, previous.key)}><ArrowLeft aria-hidden="true" /> {previous.title}</Link> : <span />}
                {next ? <Link to={pageUrl(project, next.key)}>{next.title} <ArrowRight aria-hidden="true" /></Link> : <span />}
              </div>
            </>
          ) : (
            <div className="pdocs-status"><h1>Page not found.</h1><p>There is no page “{key}” in the {project.title} documentation. <Link to={project.basePath}>Start from the overview</Link>, or press / to search.</p></div>
          )}
        </article>

        <aside className="pdocs-toc" aria-label="On this page">
          {items.length > 0 ? (
            <>
              <p>On this page</p>
              <ul>
                {items.map((item) => (
                  <li key={item.id} data-depth={item.depth}><a href={`#${item.id}`} aria-current={item.id === active ? 'true' : undefined}>{item.text}</a></li>
                ))}
              </ul>
            </>
          ) : null}
        </aside>
      </div>
      {searching ? <DocsSearch project={project} onClose={() => setSearching(false)} /> : null}
    </div>
  )
}
