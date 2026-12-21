#!/usr/bin/env node
// The main ACRYL documentation (acryl.dev/docs) as data and as plain markdown for agents. Its one source is framework/docs/framework on the main branch of
// acryldev/acryl, read here at build time (and by the browser when a page opens, like the three project docs); there is NO copy of it in this repository, so it cannot
// drift. Written at build time, never committed: public/docs/data.json for the site, public/docs/agent.md and public/docs/agent/<page>.md for agents.
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildProject } from '../src/lib/docs-core.mjs'
import { SECTIONS } from '../src/lib/framework-nav.mjs'
import { writeProject } from './sync-project-docs.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
export const MAIN_REPO = 'acryldev/acryl'
export const SOURCE_PREFIX = 'framework/docs/framework/'

/** The markdown pages (and the LICENSE) of framework/docs/framework on main, read from GitHub; throws when it cannot say or finds no pages. */
export async function fetchMainFiles(fetchImpl = fetch, token = process.env.GITHUB_TOKEN) {
  const headers = { Accept: 'application/vnd.github+json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }
  const response = await fetchImpl(`https://api.github.com/repos/${MAIN_REPO}/git/trees/main:${SOURCE_PREFIX.replace(/\/$/, '')}?recursive=1`, { headers, signal: AbortSignal.timeout(60_000) })
  if (!response.ok) throw new Error(`main docs: GitHub answered ${response.status} for the file list of ${MAIN_REPO} ${SOURCE_PREFIX}`)
  const tree = await response.json()
  if (tree.truncated) throw new Error('main docs: the file list is too large for one answer')
  const wanted = tree.tree.filter((entry) => entry.type === 'blob' && (entry.path.endsWith('.md') || /^LICENS/i.test(entry.path))).map((entry) => entry.path)
  if (!wanted.some((path) => path === 'README.md')) throw new Error(`main docs: no README.md in ${MAIN_REPO} ${SOURCE_PREFIX}`)
  const files = []
  for (let i = 0; i < wanted.length; i += 8) {
    files.push(
      ...(await Promise.all(
        wanted.slice(i, i + 8).map(async (path) => {
          const raw = await fetchImpl(`https://raw.githubusercontent.com/${MAIN_REPO}/main/${SOURCE_PREFIX}${path}`, { signal: AbortSignal.timeout(60_000) })
          if (!raw.ok) throw new Error(`main docs: ${path} answered ${raw.status}`)
          return { rel: path, content: await raw.text() }
        }),
      )),
    )
  }
  return files
}

/** The main documentation project from its files ({ rel, content }): pages in the curated order of framework-nav (a page nobody listed follows its section). */
export function mainProject(rawFiles) {
  const files = rawFiles.flatMap(({ rel, content }) => {
    if (rel.endsWith('.md')) return [{ path: `docs/${rel}`, content }]
    if (/^LICENS/i.test(rel)) return [{ path: 'docs/LICENSE.md', content: `# License\n\n\`\`\`text\n${content.trim()}\n\`\`\`\n` }]
    return []
  })
  const project = buildProject({ slug: 'docs', title: 'ACRYL', repo: MAIN_REPO, basePath: '/docs', files })
  const byRel = new Map(project.pages.map((page) => [page.path.replace(/^docs\//, ''), page]))
  const pageOf = (name) => byRel.get(name === 'README' ? 'README.md' : name === 'LICENSE' ? 'LICENSE.md' : `${name}.md`)
  const used = new Set()
  const tree = SECTIONS.flatMap((section) => {
    const listed = section.keys.map(pageOf).filter(Boolean)
    const rest = section.folder
      ? project.pages.filter((page) => page.path.startsWith(`docs/${section.folder}/`) && !listed.includes(page)).sort((a, b) => a.path.localeCompare(b.path))
      : []
    const pages = [...listed, ...rest].filter((page) => !used.has(page))
    for (const page of pages) used.add(page)
    if (pages.length === 0) return []
    // a section of one page is that page; otherwise a group
    return pages.length === 1 && !section.folder ? [{ title: section.title, key: pages[0].key }] : [{ title: section.title, children: pages.map((page) => ({ title: page.title, key: page.key })) }]
  })
  const left = project.pages.filter((page) => !used.has(page))
  const pages = project.pages.map((page) => ({ ...page, path: `${SOURCE_PREFIX}${page.path.replace(/^docs\//, '')}` }))
  const index = pages.find((page) => page.key === '')
  return { ...project, pages, tree: [...(index ? [{ title: 'Introduction', key: '' }] : []), ...tree.filter((node) => node.key !== ''), ...left.map((page) => ({ title: page.title, key: page.key }))] }
}

export const loadMainDocs = async (fetchImpl = fetch, token = process.env.GITHUB_TOKEN) => mainProject(await fetchMainFiles(fetchImpl, token))

if (import.meta.url === `file://${process.argv[1]}`) {
  const project = await loadMainDocs()
  await writeProject(project, root)
  console.log(`main docs: ${project.pages.length} pages`)
}
