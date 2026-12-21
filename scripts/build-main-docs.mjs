#!/usr/bin/env node
// The main ACRYL documentation (acryl.dev/docs) as data and as plain markdown for agents, from the framework docs copy in src/docs/framework (itself synced from
// the acryl repository's framework/docs/framework, see sync-framework-docs.mjs). Written at build time, never committed: public/docs/data.json for the site,
// public/docs/agent.md and public/docs/agent/<page>.md for agents.
import { readdir, readFile, writeFile, mkdir } from 'node:fs/promises'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildProject } from '../src/lib/docs-core.mjs'
import { SECTIONS } from '../src/lib/framework-nav.mjs'
import { writeProject } from './sync-project-docs.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const source = join(root, 'src/docs/framework')
const SOURCE_PREFIX = 'framework/docs/framework/'

async function walk(dir) {
  const out = []
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) out.push(...(await walk(path)))
    else out.push(path)
  }
  return out
}

/** The main documentation project: its pages from the folder, its sidebar in the curated order of framework-nav (a page nobody listed follows its section). */
export async function loadMainDocs(folder = source) {
  const paths = (await walk(folder)).map((path) => relative(folder, path).split('\\').join('/'))
  const files = []
  for (const rel of paths.filter((path) => path.endsWith('.md'))) files.push({ path: `docs/${rel}`, content: await readFile(join(folder, rel), 'utf8') })
  const license = paths.find((path) => /^LICENS/i.test(path))
  if (license) files.push({ path: 'docs/LICENSE.md', content: `# License\n\n\`\`\`text\n${(await readFile(join(folder, license), 'utf8')).trim()}\n\`\`\`\n` })
  const project = buildProject({ slug: 'docs', title: 'ACRYL', repo: 'acryldev/acryl', basePath: '/docs', files })
  const byRel = new Map(project.pages.map((page) => [page.path.replace(/^docs\//, ''), page]))
  const keyOfName = (name) => {
    const rel = name === 'README' ? 'README.md' : name === 'LICENSE' ? 'LICENSE.md' : `${name}.md`
    return byRel.get(rel)
  }
  const used = new Set()
  const tree = SECTIONS.flatMap((section) => {
    const listed = section.keys.map(keyOfName).filter(Boolean)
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
  return { ...project, pages, tree: [...(index ? [{ title: 'Introduction', key: '' }] : []), ...tree.filter((node) => node.key !== '' ), ...left.map((page) => ({ title: page.title, key: page.key }))] }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const project = await loadMainDocs()
  await writeProject(project)
  console.log(`main docs: ${project.pages.length} pages`)
}
