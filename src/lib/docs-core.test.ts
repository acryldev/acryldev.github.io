import { describe, expect, it } from 'vitest'
import { Slugger, agentAll, agentPageUrl, stripComments, buildProject, flatKeys, headingsOf, resolveLink, slugOf, splitFrontmatter, stripInline } from './docs-core.mjs'

const file = (path: string, content: string) => ({ path, content })
const project = buildProject({
  slug: 'demo',
  title: 'demo',
  repo: 'acryldev/demo',
  files: [
    file('README.md', '# Demo\n\nThe project.'),
    file('docs/README.md', '# Guide\n\nStart here. [Install](install.md#step-2) and [the key](operators/keys.md).'),
    file('docs/install.md', '---\ntitle: Install it\norder: 1\n---\n# Install\n\n## Step 1\n\n## Step 2\n\n## Step 2\n'),
    file('docs/operators/README.md', '# Operators\n\nFolder.'),
    file('docs/operators/keys.md', '# Keys\n\n![shot](../assets/a.png)\n\n```\n# not a heading\n```\n'),
    file('docs/operators/arch.md', 'Architecture\n============\n\nSub\n---\n'),
    file('docs/AGENTS.md', 'internal'),
    file('docs/llms.txt', 'not a page'),
    file('docs/assets/a.png', 'png'),
    file('docs/assets/desktop/PROOFS.md', '# Proofs'),
    file('docs/operators/media/notes.md', '# Notes'),
  ],
})

describe('heading ids', () => {
  it('follow GitHub: case, punctuation, spaces, and -1, -2 for repeats', () => {
    expect(slugOf('Use with Bitwarden apps')).toBe('use-with-bitwarden-apps')
    expect(slugOf('What is `npm run demo`?')).toBe('what-is-npm-run-demo')
    const slugger = new Slugger()
    expect([slugger.slug('Step'), slugger.slug('Step'), slugger.slug('Step'), slugger.slug('Step 1')]).toEqual(['step', 'step-1', 'step-2', 'step-1-1'])
  })
  it('are read from # and underlined headings, never from a code fence', () => {
    expect(headingsOf('# A\n\n```\n# nope\n```\n\nB\n=\n\nC\n--\n\n## D `x`').map((h) => [h.depth, h.text, h.id])).toEqual([[1, 'A', 'a'], [1, 'B', 'b'], [2, 'C', 'c'], [2, 'D x', 'd-x']])
  })
  it('strip inline markdown to the words', () => {
    expect(stripInline('A [link](u) and `code` and **bold**')).toBe('A link and code and bold')
    expect(stripInline('`acrylmicrovm_simple_new` and af_unix and _em_')).toBe('acrylmicrovm_simple_new and af_unix and em')
  })
})

describe('a project from its files', () => {
  it('keeps README.md and docs/**.md only, without the notes for coding agents', () => {
    expect(project.pages.map((p) => p.path).sort()).toEqual(['README.md', 'docs/README.md', 'docs/install.md', 'docs/operators/README.md', 'docs/operators/arch.md', 'docs/operators/keys.md'])
  })
  it('keys the pages by address: docs/README.md is the index, a folder README is the folder', () => {
    expect(project.pages.map((p) => p.key).sort()).toEqual(['', 'install', 'operators', 'operators/arch', 'operators/keys', 'readme'])
  })
  it('titles a page by its front matter, else its first heading', () => {
    const titles = Object.fromEntries(project.pages.map((p) => [p.key, p.title]))
    expect(titles).toMatchObject({ install: 'Install it', '': 'Guide', readme: 'Project README', 'operators/arch': 'Architecture' })
    expect(splitFrontmatter('---\ntitle: "X"\n---\nbody').data.title).toBe('X')
  })
  it('puts the index first, then loose pages, then folders with their own page', () => {
    expect(project.tree.map((n) => n.title)).toEqual(['Overview', 'Project README', 'Install it', 'Operators'])
    expect(project.tree.at(-1)).toMatchObject({ key: 'operators', children: [{ key: 'operators/arch' }, { key: 'operators/keys' }] })
    expect(flatKeys(project.tree)).toEqual(['', 'readme', 'install', 'operators', 'operators/arch', 'operators/keys'])
  })
  it('follows docs/_sidebar.json when the repository has one', () => {
    const custom = buildProject({ slug: 'd', title: 'd', repo: 'o/d', files: project.pages.map((p) => file(p.path, p.markdown)), sidebar: [{ title: 'Start', children: [{ title: 'How to install', path: 'docs/install.md' }] }] })
    expect(custom.tree).toEqual([{ title: 'Start', children: [{ title: 'How to install', key: 'install' }] }])
  })
})

describe('links written in a page', () => {
  const from = 'docs/operators/keys.md'
  it('to another page become site links, with their anchor', () => {
    expect(resolveLink(project, 'docs/README.md', 'install.md#step-2')).toEqual({ kind: 'page', href: '/demo/docs/install#step-2', key: 'install' })
    expect(resolveLink(project, from, '../install.md')).toMatchObject({ kind: 'page', href: '/demo/docs/install' })
    expect(resolveLink(project, from, './')).toMatchObject({ kind: 'page', href: '/demo/docs/operators' })
  })
  it('to images come from the repository, to other files from GitHub, to the web stay', () => {
    expect(resolveLink(project, from, '../assets/a.png')).toEqual({ kind: 'asset', href: 'https://raw.githubusercontent.com/acryldev/demo/main/docs/assets/a.png' })
    expect(resolveLink(project, from, '../../src/index.ts#L3')).toEqual({ kind: 'external', href: 'https://github.com/acryldev/demo/blob/main/src/index.ts#L3' })
    expect(resolveLink(project, from, 'https://example.test/x')).toEqual({ kind: 'external', href: 'https://example.test/x' })
    expect(resolveLink(project, from, '#keys')).toEqual({ kind: 'anchor', href: '#keys' })
    expect(resolveLink(project, from, '../../../../outside')).toMatchObject({ kind: 'external' })
  })
})

describe('the plain markdown for agents', () => {
  it('puts the index page in a file that is not named index, so the folder address still answers with the whole document', () => {
    expect(agentPageUrl(project, '')).toBe('/demo/docs/agent/_overview.md')
    expect(agentPageUrl(project, 'install')).toBe('/demo/docs/agent/install.md')
  })
  it('is every page in sidebar order, each with its title, site address and source', () => {
    const text = agentAll(project)
    expect(text.startsWith('# demo documentation')).toBe(true)
    expect(text).toContain('- Source: https://github.com/acryldev/demo/blob/main/docs/install.md')
    expect(text).toContain('- Page: https://acryl.dev/demo/docs/operators/keys')
    expect(text).not.toContain('internal')
    expect(text.indexOf('# Guide')).toBeLessThan(text.indexOf('# Install it'))
    expect(text.indexOf('# Install it')).toBeLessThan(text.indexOf('# Operators'))
  })
})

describe('comments in a page', () => {
  it('are removed, also in the middle of a line and over several lines, but never inside a code fence', () => {
    expect(stripComments('a <!-- x --> b\n<!-- one\ntwo -->\nc\n```\n<!-- keep -->\n```\nd')).toBe('a  b\nc\n```\n<!-- keep -->\n```\nd')
  })
})
