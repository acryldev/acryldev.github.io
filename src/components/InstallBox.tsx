import { useState } from 'react'
import { CommandBox } from './CommandBox'

/** The one-line install of ACRYL Control Center (public/install.sh, public/install.ps1, or Homebrew's acryl formula), for the visitor's OS first; a tab switches. */
const installs = {
  unix: { tab: 'macOS / Linux', command: 'curl -fsSL https://acryl.dev/install.sh | bash', label: 'Install ACRYL Control Center' },
  windows: { tab: 'Windows', command: 'irm https://acryl.dev/install.ps1 | iex', label: 'Install ACRYL Control Center (PowerShell)' },
  brew: { tab: 'Homebrew', command: 'brew install acryl', label: 'Install ACRYL Control Center (Homebrew, macOS or Linux)' },
} as const
type Os = keyof typeof installs

const visitorOs = (): Os => (typeof navigator !== 'undefined' && /win/i.test(navigator.userAgent) && !/darwin|mac/i.test(navigator.userAgent) ? 'windows' : 'unix')

export function InstallBox() {
  const [os, setOs] = useState<Os>(visitorOs)
  return (
    <div className="install-box">
      <div className="film-switch" role="tablist" aria-label="Choose your system">
        {(Object.keys(installs) as Os[]).map(key => (
          <button key={key} type="button" role="tab" aria-selected={key === os} className={key === os ? 'active' : undefined} onClick={() => setOs(key)}>{installs[key].tab}</button>
        ))}
      </div>
      <CommandBox command={installs[os].command} label={installs[os].label} />
      <p className="install-note">No Node and no admin for the app itself (Linux asks for sudo once if git or a desktop library is missing). The download is checked against GitHub's sha256; Windows and macOS open it without warnings because it is not browser-downloaded.</p>
      <p className="install-note">Or with Homebrew (macOS or Linux): <code>brew install acryl</code>. <code>brew upgrade acryl</code> updates it. <a href="https://formulae.brew.sh/formula/acryl" target="_blank" rel="noreferrer">Homebrew formula</a>.</p>
    </div>
  )
}
