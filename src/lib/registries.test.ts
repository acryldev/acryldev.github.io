import { describe, expect, it } from 'vitest'
import { blendCategory, blendFileUrl, blendManifestUrl, blendMatches, blendPageUrl, blendScreenshotUrl, facetCounts, matches, newAppCommand, parseBlendCatalog, parseBlendIndex, parseBlendTaxonomy, parseCategoryIcon, parsePluginIndex } from './registries'

// Real entries from the two live indexes (2026-10-19), shortened.
const gtd = { id: 'acryl.gtd', name: 'GTD Planner', kind: 'Blueprint', version: '0.1.0', path: 'blends/acryl.gtd', license: 'MIT', category: 'productivity', description: 'Getting Things Done.', parent: 'acryl.blank', runtime: 'acryl' }
const blank = { id: 'acryl.blank', name: 'Blank', kind: 'Blueprint', version: '0.1.0', path: 'blends/acryl.blank', license: 'MIT', category: 'starter', description: 'The smallest working agent.', runtime: 'acryl' }
// Real entry from the live index (2026-11-13), shortened.
const csv = { id: 'acrylblends.csv-explorer', name: 'CSV Explorer', kind: 'Blueprint', version: '0.1.0', path: 'blends/acrylblends.csv-explorer', license: 'MIT', category: 'data', description: 'Explore a CSV.', runtime: 'acrylblends' }
const zen = {
  id: 'a42null-dsh-opencode-zen-plugin', name: '@a42null/dsh-opencode-zen-plugin', description: 'OpenCode Console (Zen) models.', category: 'providers',
  compatibility: 'DSH stock', publisher: 'A42Null', repo: 'https://github.com/A42Null/dsh-opencode-zen-plugin',
  page: 'https://cordisplugins.github.io/plugins/p/a42null-dsh-opencode-zen-plugin', acrylPackage: false, provides: [], consumes: [],
  version: '0.3.6', releaseTag: 'v0.3.6', published: '2026-10-04', tarball: 'https://github.com/A42Null/dsh-opencode-zen-plugin/releases/download/v0.3.6/p.tgz',
  integrity: 'sha512-abc', install: 'dsh plugin --profile desktop add https://github.com/A42Null/dsh-opencode-zen-plugin/releases/download/v0.3.6/p.tgz',
  acrylPull: '/plugin pull github:A42Null/dsh-opencode-zen-plugin@0.3.6',
}
const unreleased = { id: 'acryl-quick-notes', name: 'acryl-quick-notes', description: '', category: 'tools', compatibility: 'ACRYL', publisher: 'inboxxobni', repo: 'https://github.com/inboxxobni/acryl-quick-notes', page: 'https://cordisplugins.github.io/plugins/p/acryl-quick-notes', acrylPackage: true, provides: ['notes'], consumes: [] }

describe('Blend registry index', () => {
  it('reads entries, keeps the parent only when present, and ignores unknown fields', () => {
    const entries = parseBlendIndex({ formatVersion: 1, entries: [blank, { ...gtd, futureField: 1 }] })
    expect(entries).toEqual([{ ...blank, origin: 'official' }, { ...gtd, origin: 'official' }])
    expect(entries[0]).not.toHaveProperty('parent')
  })

  it('skips a malformed entry instead of failing the page', () => {
    expect(parseBlendIndex({ formatVersion: 1, entries: [gtd, { ...gtd, path: '../escape' }, { id: 'x' }, null] })).toEqual([{ ...gtd, origin: 'official' }])
  })

  it('refuses another formatVersion', () => {
    expect(() => parseBlendIndex({ formatVersion: 2, entries: [] })).toThrow(/formatVersion 1/)
    expect(() => parseBlendIndex('<html>')).toThrow()
  })

  it('links the manifest and the page', () => {
    const [entry] = parseBlendIndex({ formatVersion: 1, entries: [gtd] })
    expect(blendManifestUrl(entry)).toBe('https://acrylblends.github.io/registry/blends/acryl.gtd/blend.yaml')
    expect(blendPageUrl(entry)).toBe('https://acrylblends.github.io/blends/b/acryl.gtd')
  })

  it('offers the create command only for a Blend acryl new can make an app from', () => {
    const [app, starter, unknown] = parseBlendIndex({ formatVersion: 1, entries: [csv, gtd, { ...csv, id: 'x.future', runtime: 'future' }] })
    expect(newAppCommand(app)).toBe('npx acryl@latest new my-app --from acrylblends.csv-explorer')
    expect(starter.runtime).toBe('acryl')
    expect(newAppCommand(starter)).toBeUndefined()
    expect(unknown.runtime).toBe('other')
    expect(newAppCommand(unknown)).toBeUndefined()
  })
})

describe('Cordis plugin registry index', () => {
  it('groups release fields under release only for a released plugin', () => {
    const [released, plain] = parsePluginIndex({ formatVersion: 1, entries: [zen, unreleased] })
    expect(released.release).toEqual({ version: '0.3.6', releaseTag: 'v0.3.6', published: '2026-10-04', tarball: zen.tarball, integrity: 'sha512-abc', install: zen.install, acrylPull: zen.acrylPull })
    expect(plain).not.toHaveProperty('release')
    expect(plain.description).toBe('')
  })

  it('skips entries with an unknown compatibility, a non-https repo or missing lists', () => {
    const entries = parsePluginIndex({ formatVersion: 1, entries: [{ ...zen, compatibility: 'Maybe' }, { ...zen, repo: 'http://x' }, { ...zen, provides: 'notes' }, zen] })
    expect(entries.map(entry => entry.id)).toEqual([zen.id])
  })
})

const composer = {
  id: 'acrylblends.composer', name: 'ACRYL Composer', kind: 'Blueprint', version: '0.5.0', path: 'blends/acrylblends.composer', license: 'MIT', category: 'media',
  description: "A composer's harmony workstation: pick a key, browse chords, scales and modes.", runtime: 'acrylblends', origin: 'official',
  placement: { category: 'Media', categorySlug: 'media', subcategory: 'Music', subcategorySlug: 'music' },
  page: 'https://acrylblends.github.io/blends/media/music/acrylblends.composer',
  manifest: 'https://acrylblends.github.io/registry/blends/acrylblends.composer/blend.yaml',
}
const machine = {
  id: 'acrylblends.content-machine', name: 'Content Machine', kind: 'Blueprint', version: '0.1.3', path: 'blends/acrylblends.content-machine', license: 'MIT', category: 'media',
  description: 'An AI video editor that adds captions, music, a title and b-roll.', runtime: 'acrylblends', origin: 'official',
  placement: { category: 'Media', categorySlug: 'media', subcategory: 'Content creation', subcategorySlug: 'content-creation' },
  page: 'https://acrylblends.github.io/blends/media/content-creation/acrylblends.content-machine',
  manifest: 'https://acrylblends.github.io/registry/blends/acrylblends.content-machine/blend.yaml',
}
const community = {
  id: 'inboxxobni.team-notes', name: 'Team Notes', kind: 'Blueprint', version: '0.1.0', path: 'blends/inboxxobni.team-notes', license: 'MIT', category: 'application',
  description: 'A community test Blend.', runtime: 'acrylblends', origin: 'community', publisher: 'inboxxobni',
  repository: 'https://github.com/inboxxobni/team-notes', ref: 'v0.1.0', source: 'github:inboxxobni/team-notes#v0.1.0',
  placement: { category: 'Application', categorySlug: 'application', subcategory: 'Productivity', subcategorySlug: 'productivity' },
  page: 'https://acrylblends.github.io/blends/application/productivity/inboxxobni.team-notes',
  manifest: 'https://raw.githubusercontent.com/inboxxobni/team-notes/v0.1.0/blend.yaml',
}

describe('the shared Blends catalog both sites read', () => {
  it('reads origin, placement, publisher and addresses, and computes links for an entry without them', () => {
    const [composed, notes, plain] = parseBlendIndex({ formatVersion: 1, entries: [composer, community, csv] })
    expect(composed.origin).toBe('official')
    expect(composed.placement).toEqual({ category: 'Media', categorySlug: 'media', subcategory: 'Music', subcategorySlug: 'music' })
    expect(notes.origin).toBe('community')
    expect(notes.publisher).toBe('inboxxobni')
    expect(notes.source).toBe('github:inboxxobni/team-notes#v0.1.0')
    expect(blendPageUrl(notes)).toBe(community.page)
    expect(blendManifestUrl(notes)).toBe(community.manifest)
    expect(blendManifestUrl(plain)).toBe('https://acrylblends.github.io/registry/blends/acrylblends.csv-explorer/blend.yaml')
    expect(blendPageUrl(plain)).toBe('https://acrylblends.github.io/blends/b/acrylblends.csv-explorer')
  })

  it('keeps a discovered Blend whose blend.yaml names no category, under its catalog placement', () => {
    const { category: _ignored, ...withoutCategory } = community
    const [entry] = parseBlendIndex({ formatVersion: 1, entries: [withoutCategory] })
    expect(entry.id).toBe('inboxxobni.team-notes')
    expect(blendCategory(entry)).toBe('Application')
  })

  it('offers the community source to acryl new, not the registry id', () => {
    const [notes, composed] = parseBlendIndex({ formatVersion: 1, entries: [community, composer] })
    expect(newAppCommand(notes)).toBe('npx acryl@latest new my-app --from github:inboxxobni/team-notes#v0.1.0')
    expect(newAppCommand(composed)).toBe('npx acryl@latest new my-app --from acrylblends.composer')
  })

  it('searches music over the same fields as the registry site and finds both Blends', () => {
    const entries = parseBlendIndex({ formatVersion: 1, entries: [composer, machine, community, gtd] })
    expect(entries.filter(entry => blendMatches(entry, 'music', 'all')).map(entry => entry.id)).toEqual(['acrylblends.composer', 'acrylblends.content-machine'])
    expect(blendCategory(entries[0])).toBe('Media')
    expect(entries.filter(entry => blendMatches(entry, '', 'Media')).map(entry => entry.id)).toEqual(['acrylblends.composer', 'acrylblends.content-machine'])
    expect(entries.filter(entry => blendMatches(entry, '', 'media')).map(entry => entry.id)).toEqual(['acrylblends.composer', 'acrylblends.content-machine'])
    expect(entries.filter(entry => blendMatches(entry, '', 'Application')).map(entry => entry.id)).toEqual(['inboxxobni.team-notes'])
  })
})

describe('filtering', () => {
  it('matches text across fields and one exact facet', () => {
    expect(matches(['GTD Planner', 'acryl.gtd'], 'gtd', 'productivity', 'all')).toBe(true)
    expect(matches(['GTD Planner'], 'gtd', 'productivity', 'starter')).toBe(false)
    expect(matches(['GTD Planner', undefined], '  ', 'productivity', 'productivity')).toBe(true)
  })

  it('counts facets, most common first', () => {
    expect(facetCounts(['tools', 'providers', 'tools'])).toEqual([{ value: 'tools', count: 2 }, { value: 'providers', count: 1 }])
  })
})

const taxonomy = [
  { number: 1, name: 'System', slug: 'system', page: 'https://acrylblends.github.io/blends/system', subs: [{ name: 'Operating systems', slug: 'operating-systems', page: 'https://acrylblends.github.io/blends/system/operating-systems' }, { name: 'Kernels', slug: 'kernels' }] },
  { number: 2, name: 'Application', slug: 'application', subs: [] },
  { name: 'Bad', slug: '' },
]

describe('the shared Blends catalog', () => {
  it('reads the full taxonomy in order from the catalog, skipping malformed categories and subcategories', () => {
    const parsed = parseBlendTaxonomy({ formatVersion: 1, entries: [], taxonomy: [...taxonomy, { number: 3, name: 'Media', slug: 'media', subs: [{ name: 'Music', slug: 'music' }, { name: '', slug: 'x' }, null] }, null] })
    expect(parsed.map(category => [category.number, category.name, category.slug])).toEqual([[1, 'System', 'system'], [2, 'Application', 'application'], [3, 'Media', 'media']])
    expect(parsed[0]?.subs).toEqual([{ name: 'Operating systems', slug: 'operating-systems', page: 'https://acrylblends.github.io/blends/system/operating-systems' }, { name: 'Kernels', slug: 'kernels' }])
    expect(parsed[2]?.subs).toEqual([{ name: 'Music', slug: 'music' }])
    expect(parseBlendTaxonomy(null)).toEqual([])
    expect(parseBlendTaxonomy({ formatVersion: 1, entries: [] })).toEqual([])
  })

  it('parses entries and taxonomy together, and accepts an old catalog without a taxonomy', () => {
    const catalog = parseBlendCatalog({ formatVersion: 1, entries: [csv], taxonomy: taxonomy.slice(0, 2) })
    expect(catalog.entries.map(entry => entry.id)).toEqual(['acrylblends.csv-explorer'])
    expect(catalog.taxonomy.map(category => category.slug)).toEqual(['system', 'application'])
    expect(parseBlendCatalog({ formatVersion: 1, entries: [csv] }).taxonomy).toEqual([])
  })

  it('keeps the entry screenshot and converting status, and builds file and screenshot addresses', () => {
    const withScreenshot = { ...csv, screenshot: 'https://acrylblends.github.io/registry/blends/acrylblends.csv-explorer/docs/screenshot.png' }
    const converting = { ...csv, id: 'acryl.legacy', runtime: 'acryl', status: 'converting' }
    const [shot, legacy] = parseBlendIndex({ formatVersion: 1, entries: [withScreenshot, converting] })
    expect(shot?.screenshot).toBe(withScreenshot.screenshot)
    expect(blendScreenshotUrl(shot!)).toBe(withScreenshot.screenshot)
    expect(legacy?.status).toBe('converting')
    expect(blendScreenshotUrl(legacy!)).toBe('https://acrylblends.github.io/registry/blends/acrylblends.csv-explorer/docs/screenshot.png')
    expect(blendFileUrl(shot!, 'docs/screenshots.json')).toBe('https://acrylblends.github.io/registry/blends/acrylblends.csv-explorer/docs/screenshots.json')
    const [notes] = parseBlendIndex({ formatVersion: 1, entries: [community] })
    expect(blendFileUrl(notes!, 'docs/screenshots.json')).toBe('https://raw.githubusercontent.com/inboxxobni/team-notes/v0.1.0/docs/screenshots.json')
    expect(blendScreenshotUrl(notes!)).toBe('https://raw.githubusercontent.com/inboxxobni/team-notes/v0.1.0/docs/screenshot.png')
  })
})

describe('the category pictogram', () => {
  it('is taken from the registry as plain outline shapes, and nothing else', () => {
    expect(parseCategoryIcon({ name: 'cpu', nodes: [['path', { d: 'M1 1', onload: 'evil()', style: 'x' }], ['script', { d: 'alert(1)' }], ['rect', { x: '4', width: 7 }]] }))
      .toEqual({ name: 'cpu', nodes: [['path', { d: 'M1 1' }], ['rect', { x: '4' }]] })
    expect(parseCategoryIcon({ name: 'x', nodes: [['script', {}]] })).toBeUndefined()
    expect(parseCategoryIcon({ nodes: [['path', { d: 'M1 1' }]] })).toBeUndefined()
    expect(parseCategoryIcon(undefined)).toBeUndefined()
  })

  it('rides along with the category, and a category without one has none', () => {
    const parsed = parseBlendTaxonomy({ taxonomy: [
      { number: 23, name: 'Healthcare', slug: 'healthcare', icon: { name: 'heart-pulse', nodes: [['path', { d: 'M1 1' }]] }, subs: [] },
      { number: 24, name: 'Finance', slug: 'finance', subs: [] },
    ] })
    expect(parsed.map((category) => [category.number, category.icon?.name])).toEqual([[23, 'heart-pulse'], [24, undefined]])
  })
})
