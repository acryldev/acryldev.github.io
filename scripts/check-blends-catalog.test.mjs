import { describe, expect, it } from 'vitest'
import { catalogProblem, checkCatalog } from './check-blends-catalog.mjs'

const entry = {
  id: 'acrylblends.composer', name: 'ACRYL Composer', kind: 'Blueprint', version: '0.5.0', path: 'blends/acrylblends.composer',
  license: 'MIT', category: 'media', description: 'A harmony workstation.', runtime: 'acrylblends', origin: 'official',
  placement: { category: 'Media', subcategory: 'Music' },
}
const catalog = { formatVersion: 1, entries: [entry] }
const answering = (status, body) => async () => ({ ok: status >= 200 && status < 300, status, json: async () => body })

describe('the Blends catalog check', () => {
  it('accepts a catalog with required fields, origin and placement', () => {
    expect(catalogProblem(catalog)).toBeUndefined()
  })

  it('refuses a document that is not a catalog or lists no Blends', () => {
    expect(catalogProblem(null)).toMatch(/not a JSON object/)
    expect(catalogProblem({ formatVersion: 2, entries: [entry] })).toMatch(/formatVersion 1/)
    expect(catalogProblem({ formatVersion: 1, entries: [] })).toMatch(/lists no Blends/)
  })

  it('refuses an entry with a missing field, a path outside blends/, a repeated id or a bad placement', () => {
    expect(catalogProblem({ formatVersion: 1, entries: [{ ...entry, name: '' }] })).toMatch(/no name/)
    expect(catalogProblem({ formatVersion: 1, entries: [{ ...entry, path: '../escape' }] })).toMatch(/path outside blends/)
    expect(catalogProblem({ formatVersion: 1, entries: [entry, entry] })).toMatch(/duplicate id/)
    expect(catalogProblem({ formatVersion: 1, entries: [{ ...entry, origin: 'other' }] })).toMatch(/unknown origin/)
    expect(catalogProblem({ formatVersion: 1, entries: [{ ...entry, placement: { subcategory: 'Music' } }] })).toMatch(/malformed placement/)
  })

  it('fails with the address and status when the list cannot be read', async () => {
    await expect(checkCatalog('https://example.test/catalog.json', answering(404, {}))).rejects.toThrow(/example\.test\/catalog\.json answered 404/)
    await expect(checkCatalog('https://example.test/catalog.json', async () => { throw new Error('offline') })).rejects.toThrow(/offline/)
    await expect(checkCatalog('https://example.test/catalog.json', answering(200, { formatVersion: 1, entries: [] }))).rejects.toThrow(/lists no Blends/)
    await expect(checkCatalog('https://example.test/catalog.json', answering(200, catalog))).resolves.toEqual(catalog)
  })
})
