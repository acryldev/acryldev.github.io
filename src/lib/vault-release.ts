// The installers of the ACRYL Vault desktop app, read from the latest GitHub release of its repository: this page keeps no list of versions or links.
export const VAULT_REPOSITORY = 'acrylblends/11-acryl-vault'
export const VAULT_RELEASE_API = `https://api.github.com/repos/${VAULT_REPOSITORY}/releases/latest`
export const VAULT_RELEASES_PAGE = `https://github.com/${VAULT_REPOSITORY}/releases`
export const AGENT_PROMPT_URL = 'https://raw.githubusercontent.com/acryldev/acrylmicrovmts/main/docs/agent-setup-prompt.md'

export type Os = 'mac' | 'win' | 'linux'
export type Arch = 'arm' | 'x86' | ''

/** The installers a release builds, by the end of the file name: which computer each is for, and how a person names it. */
export const INSTALLERS = [
  { suffix: 'mac-arm64.dmg', os: 'mac', arch: 'arm', label: 'macOS (Apple Silicon)', short: 'macOS' },
  { suffix: 'mac-x64.dmg', os: 'mac', arch: 'x86', label: 'macOS (Intel)', short: 'macOS Intel' },
  { suffix: 'win-x64.exe', os: 'win', arch: '', label: 'Windows', short: 'Windows' },
  { suffix: 'linux-x64.deb', os: 'linux', arch: '', label: 'Linux (Debian, Ubuntu)', short: 'Linux' },
  { suffix: 'linux-x64.tar.gz', os: 'linux', arch: '', label: 'Linux (portable, any distribution)', short: 'Linux portable' },
] as const

export interface Asset { readonly name: string; readonly size: number; readonly browser_download_url: string }
export interface Release { readonly tag: string; readonly assets: readonly Asset[] }
export type Found = { readonly installer: (typeof INSTALLERS)[number]; readonly asset: Asset }

/** The computer a visitor is on, from the browser's own words; empty when it cannot tell (a phone, an unknown system). */
export function osOf(agent: string): Os | '' {
  if (/Android|iPhone|iPad|iPod/i.test(agent)) return ''
  if (/Windows/i.test(agent)) return 'win'
  if (/Mac/i.test(agent)) return 'mac'
  if (/Linux|X11/i.test(agent)) return 'linux'
  return ''
}

/** The installers a release really has, in a fixed order. A release with none of them is no release for this page. */
export function installersOf(release: { assets?: readonly Asset[] } | null): Found[] {
  const assets = release?.assets ?? []
  return INSTALLERS.flatMap((installer) => {
    const asset = assets.find((candidate) => candidate.name.endsWith(installer.suffix))
    return asset ? [{ installer, asset }] : []
  })
}

/**
 * The one installer to make the main button, and the rest. On a Mac the chip decides (the browser says so when it can); when it cannot say, Apple
 * Silicon is the main one and the Intel installer stays one click away. No main one when the visitor's system is unknown: all are equal then.
 */
export function mainInstaller(found: readonly Found[], os: Os | '', arch: Arch): { main: Found | undefined; others: Found[] } {
  const wants = (item: Found) => item.installer.os === os && (os !== 'mac' || item.installer.arch === (arch === 'x86' ? 'x86' : 'arm'))
  const main = os === '' ? undefined : found.find(wants)
  const mine = (item: Found) => item.installer.os === os
  return { main, others: found.filter((item) => item !== main).sort((a, b) => Number(mine(b)) - Number(mine(a))) }
}

export const megabytes = (bytes: number) => `${Math.max(1, Math.round(bytes / 1_048_576))} MB`

let pending: Promise<Release | null> | undefined

/** The latest release, asked once per page (the hero and the download block share the answer); null when there is none or it cannot be read. */
export function fetchLatestRelease(): Promise<Release | null> {
  pending ??= fetch(VAULT_RELEASE_API, { headers: { Accept: 'application/vnd.github+json' } })
    .then((response) => (response.ok ? response.json() : null))
    .then((body: { tag_name?: string; assets?: Asset[] } | null) => (installersOf(body).length > 0 ? { tag: body?.tag_name ?? '', assets: body?.assets ?? [] } : null))
    .catch(() => null)
  return pending
}

let pendingPrompt: Promise<string | null> | undefined

/** The agent setup prompt, read from its one source file in the engine repository; null when it cannot be read (the page then offers no copy that could be out of date). */
export function fetchAgentPrompt(): Promise<string | null> {
  pendingPrompt ??= fetch(AGENT_PROMPT_URL)
    .then((response) => (response.ok ? response.text() : null))
    .then((text) => (text && text.trim().length > 40 ? text.trim() : null))
    .catch(() => null)
  return pendingPrompt
}
