import { describe, expect, it } from 'vitest'
import { buildProject } from './docs-core.mjs'
import { search, sectionsOf } from './docs-search'

const project = buildProject({
  slug: 'demo',
  title: 'demo',
  repo: 'o/demo',
  files: [
    { path: 'docs/README.md', content: '# Guide\n\nWelcome to the guide.\n\n## Quick start\n\nRun the command and open the app.\n' },
    { path: 'docs/install.md', content: '# Installation\n\nDownload the installer.\n\n## Windows\n\nUse the exe.\n\n```sh\nnpm install acrylvault\n```\n\n## Linux\n\nUse the deb package.\n' },
    { path: 'docs/keys.md', content: '# Keys\n\n## Derivation trace\n\nA workspace key is wrapped per device.\n' },
  ],
})
const sections = sectionsOf(project)

describe('searching a project\'s pages', () => {
  it('finds a heading first, and jumps to its id', () => {
    const [top] = search(sections, 'windows')
    expect(top).toMatchObject({ key: 'install', heading: 'Windows', id: 'windows' })
  })
  it('finds words in the text, including inside code', () => {
    expect(search(sections, 'wrapped device')[0]).toMatchObject({ key: 'keys', heading: 'Derivation trace' })
    expect(search(sections, 'npm install')[0]).toMatchObject({ key: 'install', heading: 'Windows' })
  })
  it('needs every word typed', () => {
    expect(search(sections, 'windows derivation')).toEqual([])
  })
  it('forgives an abbreviation and a typo of a heading word', () => {
    expect(search(sections, 'qst')[0]).toMatchObject({ heading: 'Quick start' })
    expect(search(sections, 'instalation')[0]).toMatchObject({ key: 'install' })
    expect(search(sections, 'derivaton')[0]).toMatchObject({ key: 'keys' })
  })
  it('gives nothing for an empty or unknown query, and a snippet around the match', () => {
    expect(search(sections, '  ')).toEqual([])
    expect(search(sections, 'zzzzqq')).toEqual([])
    expect(search(sections, 'installer')[0]?.snippet).toContain('Download the installer')
  })
})
