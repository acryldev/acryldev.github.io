import { describe, expect, it } from 'vitest'
import { INSTALLERS, installersOf, mainInstaller, osOf, type Asset } from './vault-release'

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
