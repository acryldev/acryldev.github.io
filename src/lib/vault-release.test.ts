import { describe, expect, it } from 'vitest'
import { INSTALLERS, installersOf, mainInstaller, osOf, resolveRelease, fetchNpmPublished, type Asset } from './vault-release'

const asset = (name: string): Asset => ({ name, size: 90_000_000, browser_download_url: `https://example.test/${name}` })
const release = { assets: ['ACRYL-Vault-mac-arm64.dmg', 'ACRYL-Vault-mac-x64.dmg', 'ACRYL-Vault-win-x64.exe', 'ACRYL-Vault-linux-x64.deb', 'ACRYL-Vault-linux-x64.tar.gz', 'latest.yml'].map(asset) }

describe('the visitor\'s computer', () => {
  it('is read from the browser, and unknown on a phone', () => {
    expect(osOf('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari')).toBe('mac')
    expect(osOf('Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome')).toBe('win')
    expect(osOf('Mozilla/5.0 (X11; Linux x86_64) Firefox')).toBe('linux')
    expect(osOf('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) Safari')).toBe('')
    expect(osOf('Mozilla/5.0 (Linux; Android 14) Chrome')).toBe('')
  })
})

describe('the installers of a release', () => {
  it('are the five the release builds, in order; other files and a release without them are ignored', () => {
    expect(installersOf(release).map((item) => item.installer.suffix)).toEqual(INSTALLERS.map((i) => i.suffix))
    expect(installersOf({ assets: [asset('latest.yml')] })).toEqual([])
    expect(installersOf(null)).toEqual([])
  })

  it('make the visitor\'s own the main button; on a Mac the chip decides, and Apple Silicon is the default', () => {
    const found = installersOf(release)
    expect(mainInstaller(found, 'win', '').main?.asset.name).toBe('ACRYL-Vault-win-x64.exe')
    expect(mainInstaller(found, 'linux', '').main?.asset.name).toBe('ACRYL-Vault-linux-x64.deb')
    expect(mainInstaller(found, 'mac', '').main?.asset.name).toBe('ACRYL-Vault-mac-arm64.dmg')
    expect(mainInstaller(found, 'mac', 'arm').main?.asset.name).toBe('ACRYL-Vault-mac-arm64.dmg')
    expect(mainInstaller(found, 'mac', 'x86').main?.asset.name).toBe('ACRYL-Vault-mac-x64.dmg')
    const none = mainInstaller(found, '', '')
    expect(none.main).toBeUndefined()
    expect(none.others).toHaveLength(5)
  })

  it('keep the other installer of the same system next, then the rest', () => {
    const { main, others } = mainInstaller(installersOf(release), 'mac', '')
    expect(main?.asset.name).toBe('ACRYL-Vault-mac-arm64.dmg')
    expect(others[0]?.asset.name).toBe('ACRYL-Vault-mac-x64.dmg')
    expect(others).toHaveLength(4)
  })
})

const answer = (status: number, body: unknown, type = 'application/json') => ({ ok: status >= 200 && status < 300, status, headers: { get: () => type }, json: async () => body }) as unknown as Response
const routes = (table: Record<string, Response | 'throw'>) => (async (url: string) => {
  const hit = Object.entries(table).find(([part]) => url.includes(part))
  if (!hit || hit[1] === 'throw') throw new Error('offline')
  return hit[1]
}) as unknown as typeof fetch

describe('which release the page shows', () => {
  const repos = ['acryldev/acrylvault', 'acryldev/acrylmicrovmts']
  const own = { tag: 'v0.1.1', assets: ['acrylvault-mac-arm64.dmg', 'acrylvault-win-x64.exe'].map(asset) }
  const live = { tag_name: 'v0.1.2', assets: ['acrylvault-mac-arm64.dmg', 'acrylvault-win-x64.exe'].map(asset) }
  const siteFile = '/acrylvault/release.json'

  it('is what GitHub says now, even when the build\'s own copy is older', async () => {
    const answered = await resolveRelease(routes({ 'repos/acryldev/acrylvault': answer(200, live), [siteFile]: answer(200, own) }), repos)
    expect(answered.state === 'ready' && answered.release.tag).toBe('v0.1.2')
  })

  it('asks the engine repository next when acrylvault has no release yet', async () => {
    const older = { tag_name: 'v0.1.0', assets: [asset('acrylmicrovmts-win-x64.exe')] }
    const next = await resolveRelease(routes({ 'repos/acryldev/acrylvault': answer(404, {}), 'repos/acryldev/acrylmicrovmts': answer(200, older) }), repos)
    expect(next.state === 'ready' && next.release.tag).toBe('v0.1.0')
  })

  it('falls back to the build\'s own copy when GitHub refuses, and says unavailable when that has none either', async () => {
    const refused = { 'repos/': answer(403, {}) }
    const fallback = await resolveRelease(routes({ ...refused, [siteFile]: answer(200, own) }), repos)
    expect(fallback.state === 'ready' && fallback.release.tag).toBe('v0.1.1')
    expect((await resolveRelease(routes({ ...refused, [siteFile]: answer(200, { assets: [] }) }), repos)).state).toBe('unavailable')
    expect((await resolveRelease(routes({ 'repos/': 'throw', [siteFile]: 'throw' }), repos)).state).toBe('unavailable')
  })

  it('says none only when every place answered and has no installers', async () => {
    expect((await resolveRelease(routes({ 'repos/': answer(404, {}) }), repos)).state).toBe('none')
    expect((await resolveRelease(routes({ 'repos/acryldev/acrylvault': answer(200, { assets: [] }), 'repos/acryldev/acrylmicrovmts': answer(404, {}) }), repos)).state).toBe('none')
  })
})

describe('whether the package is on npm', () => {
  const npmUrl = 'registry.npmjs.org/acrylvault/latest'
  it('is what the registry says now, a clear yes or a clear no', async () => {
    expect(await fetchNpmPublished(routes({ [npmUrl]: answer(200, { version: '0.1.2' }) }))).toBe(true)
  })
  it('is no on a 404 even when the build\'s copy says yes', async () => {
    expect(await fetchNpmPublished(routes({ [npmUrl]: answer(404, {}), '/acrylvault/release.json': answer(200, { npm: true }) }))).toBe(false)
  })
  it('falls back to the build\'s answer when npm cannot be reached, and to no with none', async () => {
    expect(await fetchNpmPublished(routes({ [npmUrl]: 'throw', '/acrylvault/release.json': answer(200, { npm: true }) }))).toBe(true)
    expect(await fetchNpmPublished(routes({ [npmUrl]: 'throw', '/acrylvault/release.json': 'throw' }))).toBe(false)
  })
})
