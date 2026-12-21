#!/usr/bin/env node
// The main ACRYL documentation (acryl.dev/docs) as data and as plain markdown for agents. Its one source is framework/docs/framework on the main branch of
// acryldev/acryl, read here at build time (from the repository's tarball: no GitHub API call) (and by the browser when a page opens, like the three project docs); there is NO copy of it in this repository, so it cannot
// drift. Written at build time, never committed: public/docs/data.json for the site, public/docs/agent.md and public/docs/agent/<page>.md for agents.
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildProject } from '../src/lib/docs-core.mjs'
import { SECTIONS } from '../src/lib/framework-nav.mjs'
import { fetchRepoFiles } from './repo-files.mjs'
import { writeProject } from './sync-project-docs.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
export const MAIN_REPO = 'acryldev/acryl'
export const SOURCE_PREFIX = 'framework/docs/framework/'

/** The markdown pages (and the LICENSE) of framework/docs/framework on main, read from the repository's tarball; throws when it cannot say or finds no README. */
export async function fetchMainFiles(fetchImpl = fetch) {
  const files = await fetchRepoFiles(MAIN_REPO, 'main', (path) => path.startsWith(SOURCE_PREFIX) && (path.endsWith('.md') || /^LICENS/i.test(path.slice(SOURCE_PREFIX.length))), fetchImpl)
  const result = files.map((file) => ({ rel: file.path.slice(SOURCE_PREFIX.length), content: file.content }))
  if (!result.some((file) => file.rel === 'README.md')) throw new Error(`main docs: no README.md in ${MAIN_REPO} ${SOURCE_PREFIX}`)
  return result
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

export const loadMainDocs = async (fetchImpl = fetch) => mainProject(await fetchMainFiles(fetchImpl))

if (import.meta.url === `file://${process.argv[1]}`) {
  const project = await loadMainDocs()
  await writeProject(project, root)
  console.log(`main docs: ${project.pages.length} pages`)
}
