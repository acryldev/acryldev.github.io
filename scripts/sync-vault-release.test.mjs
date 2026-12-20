import { describe, expect, it } from 'vitest'
import { latest, releaseDocument } from './sync-vault-release.mjs'

const asset = (name) => ({ name, size: 1, browser_download_url: `https://example.test/${name}` })
const answering = (table) => async (url) => {
  const hit = table.find(([part]) => url.includes(part))
  return { ok: hit?.[1] === 200, status: hit?.[1] ?? 404, json: async () => hit?.[2] }
}

describe('the release document', () => {
  it('keeps the installers and leaves other files out', () => {
    const doc = releaseDocument('o/r', { tag_name: 'v1', assets: [asset('acrylmicrovmts-mac-arm64.dmg'), asset('latest.yml'), asset('PKGBUILD'), asset('acrylmicrovmts-linux-x64.deb')] })
    expect(doc.assets.map((a) => a.name)).toEqual(['acrylmicrovmts-mac-arm64.dmg', 'acrylmicrovmts-linux-x64.deb'])
    expect(doc.tag).toBe('v1')
    expect(releaseDocument('o/r', { assets: [asset('latest.yml')] })).toBeNull()
  })
  it('comes from the first repository that has installers, and falls back to the next', async () => {
    const both = answering([['acryldev/', 200, { tag_name: 'v0.1.2', assets: [asset('acrylmicrovmts-win-x64.exe')] }], ['acrylblends/', 200, { tag_name: 'v0.1.0', assets: [asset('ACRYL-Vault-win-x64.exe')] }]])
    expect((await latest(both, '', ['acryldev/acrylmicrovmts', 'acrylblends/11-acryl-vault'])).tag).toBe('v0.1.2')
    const older = answering([['acryldev/', 404], ['acrylblends/', 200, { tag_name: 'v0.1.0', assets: [asset('ACRYL-Vault-win-x64.exe')] }]])
    expect((await latest(older, '', ['acryldev/acrylmicrovmts', 'acrylblends/11-acryl-vault'])).tag).toBe('v0.1.0')
    expect(await latest(answering([]), '', ['acryldev/acrylmicrovmts'])).toBeNull()
  })
  it('throws when GitHub refuses, so that the build leaves no file and is not mistaken for "no release"', async () => {
    await expect(latest(answering([['acryldev/', 403]]), '', ['acryldev/acrylmicrovmts'])).rejects.toThrow(/answered 403/)
  })
})
