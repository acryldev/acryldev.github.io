import { describe, expect, it } from 'vitest'
import { latest, npmPublished, releaseDocument } from './sync-vault-release.mjs'

const asset = (name) => ({ name, size: 1, browser_download_url: `https://example.test/${name}` })
const answering = (table) => async (url) => {
  const hit = table.find(([part]) => url.includes(part))
  return { ok: hit?.[1] === 200, status: hit?.[1] ?? 404, json: async () => hit?.[2] }
}

describe('the release document', () => {
  it('keeps the installers and leaves other files out', () => {
    const doc = releaseDocument('o/r', { tag_name: 'v1', assets: [asset('acrylvault-mac-arm64.dmg'), asset('latest.yml'), asset('PKGBUILD'), asset('acrylvault-linux-x64.deb')] })
    expect(doc.assets.map((a) => a.name)).toEqual(['acrylvault-mac-arm64.dmg', 'acrylvault-linux-x64.deb'])
    expect(doc.tag).toBe('v1')
    expect(releaseDocument('o/r', { assets: [asset('latest.yml')] })).toBeNull()
  })
  it('comes from the first repository that has installers, and falls back to the next', async () => {
    const both = answering([['acrylvault', 200, { tag_name: 'v0.1.2', assets: [asset('acrylvault-win-x64.exe')] }], ['acrylmicrovmts', 200, { tag_name: 'v0.1.0', assets: [asset('acrylmicrovmts-win-x64.exe')] }]])
    expect((await latest(both, '', ['acryldev/acrylvault', 'acryldev/acrylmicrovmts'])).tag).toBe('v0.1.2')
    const older = answering([['acrylvault', 404], ['acrylmicrovmts', 200, { tag_name: 'v0.1.0', assets: [asset('acrylmicrovmts-win-x64.exe')] }]])
    expect((await latest(older, '', ['acryldev/acrylvault', 'acryldev/acrylmicrovmts'])).tag).toBe('v0.1.0')
    expect(await latest(answering([]), '', ['acryldev/acrylvault'])).toBeNull()
  })
  it('throws when GitHub refuses, so that the build leaves no file and is not mistaken for "no release"', async () => {
    await expect(latest(answering([['acrylvault', 403]]), '', ['acryldev/acrylvault'])).rejects.toThrow(/answered 403/)
  })
})

describe('the npm check', () => {
  const npm = (status) => async () => ({ ok: status === 200, status })
  it('is a clear yes or a clear no, and never a guess', async () => {
    expect(await npmPublished(npm(200))).toBe(true)
    expect(await npmPublished(npm(404))).toBe(false)
    await expect(npmPublished(npm(503))).rejects.toThrow(/npm answered 503/)
  })
})
