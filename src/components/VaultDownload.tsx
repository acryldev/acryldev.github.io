import { Download } from 'lucide-react'
import { useEffect, useState } from 'react'
import {
  VAULT_RELEASES_PAGE,
  fetchLatestRelease,
  installersOf,
  mainInstaller,
  megabytes,
  osOf,
  type Arch,
  type Found,
  type Os,
  type Release,
} from '../lib/vault-release'

type Load = { readonly state: 'loading' } | { readonly state: 'none' } | { readonly state: 'unavailable' } | { readonly state: 'ready'; readonly release: Release; readonly os: Os | ''; readonly arch: Arch }

/** The latest release and the visitor's computer: its system from the browser's words, and on a Mac the chip when the browser will say it. */
function useRelease(): Load {
  const [load, setLoad] = useState<Load>({ state: 'loading' })
  useEffect(() => {
    let live = true
    const os = osOf(navigator.userAgent)
    const hints = (navigator as Navigator & { userAgentData?: { getHighEntropyValues: (names: string[]) => Promise<{ architecture?: string }> } }).userAgentData
    void Promise.all([
      fetchLatestRelease(),
      os === 'mac' && hints ? hints.getHighEntropyValues(['architecture']).then((values): Arch => (values.architecture === 'x86' ? 'x86' : values.architecture === 'arm' ? 'arm' : '')).catch((): Arch => '') : Promise.resolve<Arch>(''),
    ]).then(([answer, arch]) => {
      if (live) setLoad(answer.state === 'ready' ? { state: 'ready', release: answer.release, os, arch } : { state: answer.state })
    })
    return () => { live = false }
  }, [])
  return load
}

/** The one main button at the top of the page: the installer for this computer when a release exists, else a button to the block that says what is going on. */
export function VaultHeroDownload() {
  const load = useRelease()
  if (load.state === 'ready') {
    const { main } = mainInstaller(installersOf({ assets: load.release.assets }), load.os, load.arch)
    if (main) return <a className="button" href={main.asset.browser_download_url} download><Download aria-hidden="true" /> Download for {main.installer.short}</a>
  }
  return <a className="button" href="#download"><Download aria-hidden="true" /> Download acrylmicrovmts</a>
}

/** The line under the hero buttons: which file the main button gets, or why there is none. */
export function VaultHeroNote() {
  const load = useRelease()
  if (load.state === 'ready') {
    const { main } = mainInstaller(installersOf({ assets: load.release.assets }), load.os, load.arch)
    if (main) return <p className="hero-note">{main.asset.name} · {megabytes(main.asset.size)} · <a href="#download">other computers</a></p>
  }
  if (load.state === 'none') return <p className="hero-note">The installers are being finished. The two other ways below work today.</p>
  if (load.state === 'unavailable') return <p className="hero-note">The installers could not be looked up just now. <a href="#download">Download page</a></p>
  return null
}

/** Every installer of the latest release; the visitor's own first and in the strong colour. Until a release exists it says so, with no link that leads nowhere. */
export function VaultDownload() {
  const load = useRelease()
  if (load.state === 'loading') return <div className="vault-download" role="status"><p>Looking for the latest installers...</p></div>
  if (load.state === 'unavailable') {
    return (
      <div className="vault-download" role="status">
        <p><strong>The list of installers could not be loaded just now.</strong> The files are on the releases page; the newest release is marked Latest.</p>
        <a className="button" href={`${VAULT_RELEASES_PAGE}/latest`} target="_blank" rel="noreferrer"><Download aria-hidden="true" /> Open the latest release</a>
      </div>
    )
  }
  if (load.state === 'none') {
    return (
      <div className="vault-download" role="status">
        <p><strong>The installers are not published yet.</strong> They are built for macOS, Windows and Linux, and the buttons appear here the moment the first release is out. The other two ways below work today.</p>
        <a className="button secondary" href={VAULT_RELEASES_PAGE} target="_blank" rel="noreferrer">Releases on GitHub</a>
      </div>
    )
  }
  const found = installersOf({ assets: load.release.assets })
  const { main, others } = mainInstaller(found, load.os, load.arch)
  const button = (item: Found, strong: boolean) => (
    <li key={item.asset.name}>
      <a className={strong ? 'button' : 'button secondary'} href={item.asset.browser_download_url} download>
        <Download aria-hidden="true" /> {item.installer.label}
      </a>
      <span>{item.asset.name} · {megabytes(item.asset.size)}</span>
    </li>
  )
  return (
    <div className="vault-download">
      <ul>
        {main ? button(main, true) : null}
        {others.map((item) => button(item, false))}
      </ul>
      <p>Version {load.release.tag.replace(/^v/, '')}. Open the file, then open the app and choose a master password. No Node, npm or terminal needed. The first start of an unsigned build may ask once: on a Mac right-click the app and choose Open; on Windows choose More info, then Run anyway.</p>
    </div>
  )
}
