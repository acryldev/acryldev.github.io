// The documentation of a project, as data: a repository's README.md and docs/** turned into pages, a sidebar, heading ids, resolved links and the
// plain-markdown version for agents. Pure and shared: the build (scripts/sync-project-docs.mjs) and the browser both use this one file, so a heading id
// written into the search index is the id the page draws, and a link means the same thing in both. Plain JavaScript (with a .d.mts beside it) because
// the build runs it with node, not through a compiler.

/** The markdown without its HTML comments (the markers a repository keeps for its own scripts), but with code fences left exactly as written. */
export function stripComments(markdown) {
  const out = []
  let fence = ''
  let inComment = false
  for (const line of markdown.split(/\r?\n/)) {
    const fenceMatch = !inComment && /^\s{0,3}(`{3,}|~{3,})/.exec(line)
    if (fenceMatch) {
      fence = fence === '' ? fenceMatch[1][0] : fenceMatch[1][0] === fence ? '' : fence
      out.push(line)
      continue
    }
    if (fence !== '') {
      out.push(line)
      continue
    }
    let rest = line
    let kept = ''
    while (rest !== '') {
      if (inComment) {
        const end = rest.indexOf('-->')
        if (end < 0) { rest = ''; break }
        inComment = false
        rest = rest.slice(end + 3)
      } else {
        const start = rest.indexOf('<!--')
        if (start < 0) { kept += rest; rest = ''; break }
        kept += rest.slice(0, start)
        inComment = true
        rest = rest.slice(start + 4)
      }
    }
    if (kept.trim() !== '' || line.trim() === '') out.push(kept)
  }
  return out.join('\n')
}

/** The id GitHub gives a heading, so that links written for GitHub (`#some-heading`) keep working: lower case, punctuation removed, spaces to hyphens. */
export function slugOf(text) {
  return String(text)
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\p{Pc}\- ]/gu, '')
    .replace(/ /g, '-')
}

/** Gives each heading of one page its id; a repeated heading gets -1, -2 as on GitHub. */
export class Slugger {
  constructor() {
    this.occurrences = new Map()
  }

  slug(text) {
    const original = slugOf(text)
    let slug = original
    while (this.occurrences.has(slug)) {
      const n = (this.occurrences.get(original) ?? 0) + 1
      this.occurrences.set(original, n)
      slug = `${original}-${n}`
    }
    this.occurrences.set(slug, 0)
    return slug
  }
}

/** The words of a piece of inline markdown, without its syntax: `[a](b)` is a, `code` is code, *x* is x. */
export function stripInline(text) {
  return String(text)
    .split(/(`+[^`]*`+)/)
    .map((part, index) =>
      index % 2 === 1
        ? part.replace(/^`+|`+$/g, '')
        : part
            .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
            .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
            .replace(/\[([^\]]*)\]\[[^\]]*\]/g, '$1')
            .replace(/<[^>]+>/g, '')
            // emphasis only: an underscore inside a word (af_unix) belongs to the word
            .replace(/(^|[^\w])(_{1,2})([^_]+?)\2(?=[^\w]|$)/g, '$1$3')
            .replace(/\*+([^*]+?)\*+/g, '$1')
            .replace(/~~/g, '')
            .replace(/\\([\\`*_{}[\]()#+\-.!|])/g, '$1')
            .replace(/&amp;/g, '&'),
    )
    .join('')
    .trim()
}

/** A page's markdown without its front matter, and the plain `key: value` lines of that front matter. */
export function splitFrontmatter(markdown) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(markdown)
  if (!match) return { body: markdown, data: {} }
  const data = {}
  for (const line of match[1].split(/\r?\n/)) {
    const pair = /^([A-Za-z_][\w-]*):\s*(.*)$/.exec(line)
    if (pair) data[pair[1]] = pair[2].replace(/^["']|["']$/g, '').trim()
  }
  return { body: markdown.slice(match[0].length), data }
}

/** Every heading of a page in order, with its id: `#` style and underlined style, never inside a code fence. */
export function headingsOf(markdown) {
  const slugger = new Slugger()
  const found = []
  const lines = markdown.split(/\r?\n/)
  let fence = ''
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i]
    const fenceMatch = /^\s{0,3}(`{3,}|~{3,})/.exec(line)
    if (fenceMatch) {
      if (fence === '') fence = fenceMatch[1][0]
      else if (fenceMatch[1][0] === fence) fence = ''
      continue
    }
    if (fence !== '') continue
    const atx = /^\s{0,3}(#{1,6})\s+(.+?)\s*#*\s*$/.exec(line)
    if (atx) {
      const text = stripInline(atx[2])
      if (text) found.push({ depth: atx[1].length, text, id: slugger.slug(text), line: i })
      continue
    }
    const next = lines[i + 1]
    if (next !== undefined && /\S/.test(line) && !/^\s{0,3}([-*+]|\d+[.)])\s/.test(line) && !/^\s*[>|]/.test(line)) {
      const setext = /^\s{0,3}(=+|-+)\s*$/.exec(next)
      if (setext) {
        const text = stripInline(line.trim())
        if (text) found.push({ depth: setext[1][0] === '=' ? 1 : 2, text, id: slugger.slug(text), line: i })
        i += 1
      }
    }
  }
  return found
}

const titleCase = (name) => name.replace(/[-_]+/g, ' ').replace(/^\d+\s+/, '').replace(/^./, (c) => c.toUpperCase())

/** Headings that say nothing about the page (a page that opens with 'TL;DR' is named by its file instead). */
const GENERIC = /^(tl;?dr|summary|overview|contents|table of contents)$/i

/** The page's title: its front matter title, else its first heading, else its file name. */
export function titleOf(markdown, fallback, data = {}) {
  if (data.title) return data.title
  const headings = headingsOf(markdown)
  const first = headings.find((heading) => heading.depth === 1 && !GENERIC.test(heading.text)) ?? headings.find((heading) => !GENERIC.test(heading.text))
  return first ? first.text : titleCase(fallback)
}

const EXCLUDED = /(^|\/)(AGENTS|CLAUDE)\.md$/i
/** Folders that hold pictures, videos and proofs, not pages: left out of the sidebar, the search and the agent documents. */
const ASSET_FOLDER = /(^|\/)(assets|images|img|media|static|screenshots|videos?|public)\//i

/** Whether a repository file is a page of the documentation: README.md and the markdown under docs/, but not the notes written for coding agents. */
export function isDocPath(path) {
  if (EXCLUDED.test(path) || ASSET_FOLDER.test(path)) return false
  return path === 'README.md' || (/^docs\/.+\.md$/i.test(path) && !/(^|\/)_/.test(path))
}

/** The key of a page, which is its address under /docs: docs/README.md is '', docs/a/b.md is 'a/b', docs/a/README.md is 'a'; the root README is 'readme'. */
export function keyOf(path, hasDocsIndex) {
  if (path === 'README.md') return hasDocsIndex ? 'readme' : ''
  return path
    .replace(/^docs\//, '')
    .replace(/\.md$/i, '')
    .replace(/(^|\/)README$/i, '')
    .replace(/\/$/, '')
}

const collator = new Intl.Collator('en', { numeric: true, sensitivity: 'base' })

/**
 * The documentation of one project from its files. `files` is [{ path, content }] (any repository files; only the pages are used). `sidebar`, when the
 * repository has docs/_sidebar.json, is its parsed content: a list of { title, path?, children? } that decides the order and grouping. Without it the
 * sidebar follows the folders: a folder is a group named by its README, its pages in front matter `order`, then by name.
 */
export function buildProject({ slug, title, repo, branch = 'main', basePath, files, sidebar }) {
  const docFiles = files.filter((file) => isDocPath(file.path))
  const hasDocsIndex = docFiles.some((file) => file.path === 'docs/README.md')
  const pages = docFiles.map((file) => {
    const { body: withComments, data } = splitFrontmatter(file.content)
    const body = stripComments(withComments)
    const key = keyOf(file.path, hasDocsIndex)
    const headings = headingsOf(body)
    return {
      key,
      path: file.path,
      title: file.path === 'README.md' && hasDocsIndex ? 'Project README' : titleOf(body, file.path.replace(/\.md$/i, '').split('/').at(-1) ?? 'Page', data),
      order: data.order === undefined ? undefined : Number(data.order),
      headings: headings.map(({ depth, text, id }) => ({ depth, text, id })),
      markdown: body,
    }
  })
  const byPath = new Map(pages.map((page) => [page.path, page]))
  const tree = sidebar ? treeFromSidebar(sidebar, byPath) : treeFromFolders(pages)
  return { slug, title, repo, branch, basePath: basePath ?? `/${slug}/docs`, pages, tree }
}

function pageOrder(a, b) {
  const x = a.order ?? Number.POSITIVE_INFINITY
  const y = b.order ?? Number.POSITIVE_INFINITY
  return x === y ? collator.compare(a.title, b.title) : x - y
}

/** The sidebar from the folders: the index first, then loose pages, then folders, each folder a group opened by its own README. */
function treeFromFolders(pages) {
  const root = { title: '', key: undefined, children: [], folders: new Map() }
  const ensure = (parts) => {
    let node = root
    for (const part of parts) {
      let next = node.folders.get(part)
      if (!next) {
        next = { title: titleCase(part), key: undefined, children: [], folders: new Map() }
        node.folders.set(part, next)
        node.children.push(next)
      }
      node = next
    }
    return node
  }
  const sorted = [...pages].sort(pageOrder)
  for (const page of sorted) {
    if (page.path === 'README.md' || page.path === 'docs/README.md') continue
    const parts = page.path.replace(/^docs\//, '').split('/')
    const file = parts.pop() ?? ''
    if (/^README\.md$/i.test(file)) {
      const folder = ensure(parts)
      folder.key = page.key
      folder.title = page.title
      folder.order = page.order
    } else {
      ensure(parts).children.push({ title: page.title, key: page.key, order: page.order })
    }
  }
  const finish = (node) => {
    const kids = node.children.map((child) => (child.folders ? finish(child) : child))
    const leaves = kids.filter((kid) => !kid.children).sort(pageOrder)
    const folders = kids.filter((kid) => kid.children).sort(pageOrder)
    const out = { title: node.title, ...(node.key === undefined ? {} : { key: node.key }), ...(node.order === undefined ? {} : { order: node.order }) }
    if (leaves.length + folders.length > 0) out.children = [...leaves, ...folders]
    return out
  }
  const top = finish(root).children ?? []
  const index = pages.find((page) => page.path === 'docs/README.md') ?? pages.find((page) => page.path === 'README.md' && page.key === '')
  const readme = pages.find((page) => page.path === 'README.md' && page.key === 'readme')
  return [
    ...(index ? [{ title: 'Overview', key: index.key }] : []),
    ...(readme ? [{ title: 'Project README', key: readme.key }] : []),
    ...top,
  ]
}

function treeFromSidebar(sidebar, byPath) {
  const build = (items) =>
    (Array.isArray(items) ? items : []).flatMap((item) => {
      const page = item.path ? byPath.get(item.path) : undefined
      const children = item.children ? build(item.children) : []
      if (!page && children.length === 0 && !item.title) return []
      return [{ title: item.title ?? page?.title ?? '', ...(page ? { key: page.key } : {}), ...(children.length > 0 ? { children } : {}) }]
    })
  return build(sidebar)
}

/** The pages of a sidebar in the order a reader meets them: the group's own page, then its children. */
export function flatKeys(tree) {
  const keys = []
  const walk = (nodes) => {
    for (const node of nodes) {
      if (node.key !== undefined && !keys.includes(node.key)) keys.push(node.key)
      if (node.children) walk(node.children)
    }
  }
  walk(tree)
  return keys
}

const IMAGE = /\.(png|jpe?g|gif|webp|svg|avif|ico|mp4|webm)$/i

const normalize = (parts) => {
  const out = []
  for (const part of parts) {
    if (part === '..') {
      if (out.length === 0) return undefined
      out.pop()
    } else if (part !== '.' && part !== '') out.push(part)
  }
  return out.join('/')
}

/** The raw address of a repository file, for images. */
export const rawUrl = (project, path) => `https://raw.githubusercontent.com/${project.repo}/${project.branch}/${path}`
/** The GitHub page of a repository file. */
export const blobUrl = (project, path) => `https://github.com/${project.repo}/blob/${project.branch}/${path}`
/** The GitHub address to edit a page. */
export const editUrl = (project, path) => `https://github.com/${project.repo}/edit/${project.branch}/${path}`
/** The address of a page on the site. */
export const pageUrl = (project, key) => (key === '' ? project.basePath : `${project.basePath}/${key}`)

/**
 * What a link or image written in the page at `fromPath` points at: another page of this documentation (a site link), an anchor, a file of the repository
 * (an image from its raw address, anything else from GitHub), or somewhere else on the web.
 */
export function resolveLink(project, fromPath, href) {
  if (href === '' || href.startsWith('#')) return { kind: 'anchor', href }
  if (/^[a-z][a-z0-9+.-]*:/i.test(href) || href.startsWith('//')) return { kind: 'external', href }
  const [pathPart = '', hash] = href.split('#')
  const [cleanPath = ''] = pathPart.split('?')
  const base = cleanPath.startsWith('/') ? [] : fromPath.split('/').slice(0, -1)
  const target = normalize([...base, ...cleanPath.split('/')])
  if (target === undefined) return { kind: 'external', href: `https://github.com/${project.repo}` }
  const suffix = hash ? `#${hash}` : ''
  const byPath = new Map(project.pages.map((page) => [page.path, page]))
  const asPage = byPath.get(target) ?? byPath.get(`${target}/README.md`.replace(/^\//, '')) ?? byPath.get(`${target}.md`)
  if (asPage) return { kind: 'page', href: `${pageUrl(project, asPage.key)}${suffix}`, key: asPage.key }
  if (IMAGE.test(target)) return { kind: 'asset', href: rawUrl(project, target) }
  if (target === '') return { kind: 'external', href: `https://github.com/${project.repo}${suffix}` }
  return { kind: 'external', href: `${blobUrl(project, target)}${suffix}` }
}

/** The site address of the plain-markdown version of one page, and of all of them. */
export const agentPageUrl = (project, key) => `${project.agentBase ?? `${project.basePath}/agent`}/${key === '' ? '_overview' : key}.md`
export const agentAllUrl = (project) => project.agentBase ?? `${project.basePath}/agent`

const ORIGIN = 'https://acryl.dev'

/** One page for an agent: its title, where it lives on the site and on GitHub, then its markdown as written. */
export function agentPage(project, page) {
  return [
    `# ${page.title}`,
    '',
    `- Page: ${ORIGIN}${pageUrl(project, page.key)}`,
    `- Source: ${blobUrl(project, page.path)}`,
    `- Project: ${project.title}`,
    '',
    page.markdown.trim(),
    '',
  ].join('\n')
}

/** All of a project's pages in one plain markdown document, in sidebar order, each with its title, path and source address. */
export function agentAll(project) {
  const order = flatKeys(project.tree)
  const byKey = new Map(project.pages.map((page) => [page.key, page]))
  const listed = order.flatMap((key) => (byKey.has(key) ? [byKey.get(key)] : []))
  const rest = project.pages.filter((page) => !order.includes(page.key))
  const pages = [...listed, ...rest]
  return [
    `# ${project.title} documentation`,
    '',
    `All ${pages.length} pages of the ${project.title} documentation as one plain markdown document, in reading order.`,
    `Read online: ${ORIGIN}${project.basePath}`,
    `This document: ${ORIGIN}${agentAllUrl(project)}`,
    `Source: https://github.com/${project.repo}`,
    `One page at a time: ${ORIGIN}${agentPageUrl(project, '').replace(/_overview\.md$/, '<page>')}  (the same address with .md also works)`,
    '',
    '## Pages',
    '',
    ...pages.map((page) => `- ${page.title} (${page.path}): ${ORIGIN}${agentPageUrl(project, page.key)}`),
    '',
    ...pages.flatMap((page) => ['---', '', agentPage(project, page)]),
  ].join('\n')
}
