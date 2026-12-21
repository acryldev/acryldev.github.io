import { describe, expect, it } from 'vitest'
import { lastGood } from './last-good.mjs'
import { isReleaseDocument } from './sync-vault-release.mjs'

const answers = (status, body) => async () => ({ ok: status === 200, status, text: async () => body })

describe('the last good value, read from the live site', () => {
  it('is the live file when it has the shape asked for', async () => {
    expect(await lastGood('/stars.json', (v) => Number.isInteger(v.stars), answers(200, '{"repository":"a/b","stars":7}'))).toEqual({ repository: 'a/b', stars: 7 })
  })
  it('is nothing for a 404, a page that is not JSON or a wrong shape, and never throws', async () => {
    expect(await lastGood('/x', () => true, answers(404, ''))).toBeUndefined()
    expect(await lastGood('/x', () => true, answers(200, '<!doctype html>'))).toBeUndefined()
    expect(await lastGood('/x', (v) => Array.isArray(v.assets), answers(200, '{"a":1}'))).toBeUndefined()
    expect(await lastGood('/x', () => true, async () => { throw new Error('offline') })).toBeUndefined()
  })
  it('accepts a release document with a list of installers and a yes or no for npm, and nothing else', () => {
    expect(isReleaseDocument({ repository: 'a/b', tag: 'v1', assets: [], npm: true })).toBe(true)
    expect(isReleaseDocument({ assets: [] })).toBe(false)
    expect(isReleaseDocument(null)).toBe(false)
  })
})
