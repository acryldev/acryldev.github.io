import { Download } from 'lucide-react'
import { useEffect, useState } from 'react'

const REPOSITORY = 'acrylblends/11-acryl-vault'
const RELEASE = `https://api.github.com/repos/${REPOSITORY}/releases/latest`
const RELEASES_PAGE = `https://github.com/${REPOSITORY}/releases`

/** The installers the release builds, by the end of their file name: what a person calls it, and which computer it is for. */
const INSTALLERS = [
  { suffix: 'mac-arm64.dmg', os: 'mac', name: 'macOS', detail: 'Apple Silicon (M1 and later)' },
  { suffix: 'mac-x64.dmg', os: 'mac', name: 'macOS', detail: 'Intel' },
  { suffix: 'win-x64.exe', os: 'win', name: 'Windows', detail: '64-bit' },
  { suffix: 'linux-x64.deb', os: 'linux', name: 'Linux', detail: 'Debian and Ubuntu' },
  { suffix: 'linux-x64.tar.gz', os: 'linux', name: 'Linux', detail: 'portable, any distribution' },
] as const

interface Asset { readonly name: string; readonly size: number; readonly browser_download_url: string }
type Load =
  | { readonly state: 'loading' }
  | { readonly state: 'ready'; readonly tag: string; readonly assets: readonly Asset[] }
  | { readonly state: 'none' }

const megabytes = (bytes: number) => `${Math.max(1, Math.round(bytes / 1_048_576))} MB`

/** The computer the visitor is on, so its installers come first. */
function ownOs(): 'mac' | 'win' | 'linux' | '' {
  const agent = typeof navigator === 'undefined' ? '' : navigator.userAgent
  if (/Windows/i.test(agent)) return 'win'
  if (/Mac/i.test(agent)) return 'mac'
  if (/Linux|X11/i.test(agent) && !/Android/i.test(agent)) return 'linux'
  return ''
}

/**
 * The download block: the installers of the latest GitHub release of the desktop app, read when the page opens, so a new release shows here
 * with nothing to change on this page. Until a release exists it says so plainly and offers no link that would lead nowhere.
 */
export function VaultDownload() {
  const [load, setLoad] = useState<Load>({ state: 'loading' })

  useEffect(() => {
    const controller = new AbortController()
    fetch(RELEASE, { signal: controller.signal, headers: { Accept: 'application/vnd.github+json' } })
      .then((response) => (response.ok ? response.json() : null))
      .then((release: { tag_name?: string; assets?: Asset[] } | null) => {
        const assets = (release?.assets ?? []).filter((asset) => INSTALLERS.some((installer) => asset.name.endsWith(installer.suffix)))
        setLoad(assets.length > 0 ? { state: 'ready', tag: release?.tag_name ?? '', assets } : { state: 'none' })
      })
      .catch(() => { if (!controller.signal.aborted) setLoad({ state: 'none' }) })
    return () => controller.abort()
  }, [])

  if (load.state === 'loading') return <div className="vault-download" role="status"><p>Looking for the latest installers...</p></div>

  if (load.state === 'none') {
    return (
      <div className="vault-download" role="status">
        <p><strong>The installers are not published yet.</strong> They are built for macOS, Windows and Linux, and appear here the moment the first release is out. Until then, the three steps below start the same vault from a terminal.</p>
        <a className="button secondary" href={RELEASES_PAGE} target="_blank" rel="noreferrer">Releases on GitHub</a>
      </div>
    )
  }

  const mine = ownOs()
  const found = INSTALLERS.flatMap((installer) => {
    const asset = load.assets.find((candidate) => candidate.name.endsWith(installer.suffix))
    return asset ? [{ installer, asset }] : []
  }).sort((a, b) => Number(b.installer.os === mine) - Number(a.installer.os === mine))

  return (
    <div className="vault-download">
      <ul>
        {found.map(({ installer, asset }) => (
          <li key={asset.name}>
            <a className={installer.os === mine ? 'button' : 'button secondary'} href={asset.browser_download_url} download>
              <Download aria-hidden="true" /> {installer.name} · {installer.detail}
            </a>
            <span>{asset.name} · {megabytes(asset.size)}</span>
          </li>
        ))}
      </ul>
      <p>Version {load.tag.replace(/^v/, '')}. No Node, npm or terminal needed. The first start of an unsigned build may ask once: on macOS right-click the app and choose Open, on Windows choose More info, then Run anyway.</p>
    </div>
  )
}
