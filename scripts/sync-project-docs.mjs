#!/usr/bin/env node
// The documentation sites (acryl.dev/<project>/docs): each project's README.md and docs/** are fetched from its repository at build time and written as
// data for the page (public/<project>/docs/data.json) and as plain markdown for agents (public/<project>/docs/agent.md, and agent/<page>.md for every
// page). Nothing here is committed: a build that cannot read a repository FAILS, so the previous deploy stays up and no page ships out of date.
// The browser refreshes the page it shows from the repository itself, so a text fixed upstream is on the site within minutes without a rebuild.
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { agentAll, agentPage, buildProject, isDocPath, keyOf } from '../src/lib/docs-core.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')

export const PROJECTS = [
  { slug: 'acrylvault', title: 'acrylvault', repo: 'acryldev/acrylvault' },
  { slug: 'acrylmicrovm', title: 'ACRYL microVMs', repo: 'acryldev/acrylmicrovm' },
  { slug: 'acrylmicrovmts', title: 'acrylmicrovmts', repo: 'acryldev/acrylmicrovmts' },
]

/** The repository's README.md and docs/**.md (and docs/_sidebar.json when it has one), read from GitHub; throws when it cannot say. */
export async function fetchFiles(repo, branch = 'main', fetchImpl = fetch, token = process.env.GITHUB_TOKEN) {
  const headers = { Accept: 'application/vnd.github+json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }
  const response = await fetchImpl(`https://api.github.com/repos/${repo}/git/trees/${branch}?recursive=1`, { headers, signal: AbortSignal.timeout(60_000) })
  if (!response.ok) throw new Error(`${repo}: GitHub answered ${response.status} for the file list`)
  const tree = await response.json()
  if (tree.truncated) throw new Error(`${repo}: the file list is too large for one answer`)
  const wanted = tree.tree.filter((entry) => entry.type === 'blob' && (isDocPath(entry.path) || entry.path === 'docs/_sidebar.json')).map((entry) => entry.path)
  if (!wanted.includes('README.md') && !wanted.includes('docs/README.md')) throw new Error(`${repo}: no README.md to start the documentation from`)
  const files = []
  for (let i = 0; i < wanted.length; i += 8) {
    const batch = await Promise.all(
      wanted.slice(i, i + 8).map(async (path) => {
        const raw = await fetchImpl(`https://raw.githubusercontent.com/${repo}/${branch}/${path}`, { signal: AbortSignal.timeout(60_000) })
        if (!raw.ok) throw new Error(`${repo}: ${path} answered ${raw.status}`)
        return { path, content: await raw.text() }
      }),
    )
    files.push(...batch)
  }
  return files
}

/** A project's documentation from its repository. */
export async function loadProject(config, fetchImpl = fetch, token = process.env.GITHUB_TOKEN) {
  const files = await fetchFiles(config.repo, 'main', fetchImpl, token)
  const sidebarFile = files.find((file) => file.path === 'docs/_sidebar.json')
  let sidebar
  if (sidebarFile) {
    try {
      sidebar = JSON.parse(sidebarFile.content)
    } catch {
      throw new Error(`${config.repo}: docs/_sidebar.json is not valid JSON`)
    }
  }
  return buildProject({ ...config, branch: 'main', files, sidebar })
}

/** The files a project's documentation is written as: its data, and the plain markdown for agents (all pages, and one file per page). */
export function outputsOf(project) {
  const dir = `public${project.basePath}`
  const files = new Map()
  files.set(`${dir}/data.json`, `${JSON.stringify(project)}\n`)
  files.set(`${dir}/agent.md`, agentAll(project))
  const keys = project.pages.map((page) => page.key)
  for (const page of project.pages) {
    // never `index`: a file named index in the folder would be served for the folder's own address (/…/docs/agent), which is the whole document
    const name = page.key === '' ? '_overview' : page.key
    files.set(`${dir}/agent/${name}.md`, agentPage(project, page))
    // the address without .md, where no other page lies under it (a file cannot also be a folder)
    const isFolder = keys.some((key) => key.startsWith(`${page.key}/`) && page.key !== '')
    if (!isFolder && page.key !== '') files.set(`${dir}/agent/${page.key}`, agentPage(project, page))
  }
  return files
}

export async function writeProject(project, base = root) {
  await rm(join(base, `public${project.basePath}`, 'agent'), { recursive: true, force: true })
  for (const [path, content] of outputsOf(project)) {
    await mkdir(dirname(join(base, path)), { recursive: true })
    await writeFile(join(base, path), content)
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const only = process.argv.slice(2)
  const token = process.env.GITHUB_TOKEN
  for (const config of PROJECTS.filter((p) => only.length === 0 || only.includes(p.slug))) {
    try {
      const project = await loadProject(config, fetch, token)
      await writeProject(project)
      console.log(`project docs: ${config.slug} ${project.pages.length} pages from ${config.repo}`)
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : String(cause)
      // a developer's machine without a token may be refused by GitHub: keep what is already there; the deploy has a token and never takes this path
      if (!process.env.CI && existsSync(join(root, `public/${config.slug}/docs/data.json`))) {
        console.warn(`project docs: ${message}; keeping the copy of ${config.slug} already written`)
        continue
      }
      console.error(`project docs: ${message}`)
      process.exit(1)
    }
  }
}

export { keyOf, readFile }
