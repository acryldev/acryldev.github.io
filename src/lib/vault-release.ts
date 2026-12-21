// The installers of the acrylvault desktop app, read from the latest GitHub release: this page keeps no list of versions or links.
/**
 * Where the installers are: the acrylvault repository's own releases, and until it has one the acrylmicrovmts release that carried the first build.
 * The first that has installers wins.
 */
export const RELEASE_REPOSITORIES = ['acryldev/acrylvault', 'acryldev/acrylmicrovmts'] as const
export const VAULT_RELEASES_PAGE = `https://github.com/${RELEASE_REPOSITORIES[0]}/releases`
export const RELEASE_FILE = '/acrylvault/release.json'
export const NPM_PACKAGE = 'acrylvault'
export const AGENT_PROMPT_URL = 'https://raw.githubusercontent.com/acryldev/acrylvault/main/docs/agent-setup-prompt.md'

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

export type ReleaseAnswer =
  | { readonly state: 'ready'; readonly release: Release }
  /** Every place answered and none has installers yet. */
  | { readonly state: 'none' }
  /** The answer could not be had (offline, or GitHub's limit for one network address was reached): not the same as there being none. */
  | { readonly state: 'unavailable' }

interface Body { readonly tag_name?: string; readonly tag?: string; readonly assets?: readonly Asset[]; readonly npm?: unknown }
const releaseOf = (body: Body | null): Release | null => (installersOf(body).length > 0 ? { tag: body?.tag_name ?? body?.tag ?? '', assets: body?.assets ?? [] } : null)

/** The site's own copy of the answer (release.json, written by the build): only the fallback, because it is as old as the last build. */
async function siteCopy(fetchImpl: typeof fetch): Promise<Body | null> {
  try {
    const response = await fetchImpl(RELEASE_FILE, { headers: { Accept: 'application/json' } })
    return response.ok && (response.headers.get('content-type') ?? '').includes('json') ? ((await response.json()) as Body) : null
  } catch {
    return null
  }
}

/**
 * The latest release with installers, asked of GitHub when the page opens, so a release published a minute ago is on the page with no rebuild.
 * GitHub's API allows 60 questions an hour for one network address, so a shared office or a busy computer can be refused: then the site's own copy
 * (written by the build) answers, possibly a few hours old, and only when that holds no installers either is it `unavailable`, never reported as "none".
 */
export async function resolveRelease(
  fetchImpl: typeof fetch = fetch,
  repositories: readonly string[] = RELEASE_REPOSITORIES,
): Promise<ReleaseAnswer> {
  let refused = false
  for (const repository of repositories) {
    try {
      const response = await fetchImpl(`https://api.github.com/repos/${repository}/releases/latest`, { headers: { Accept: 'application/vnd.github+json' } })
      if (response.status === 404) continue
      if (!response.ok) { refused = true; continue }
      const release = releaseOf((await response.json()) as Body)
      if (release) return { state: 'ready', release }
    } catch {
      refused = true
    }
  }
  if (!refused) return { state: 'none' }
  const own = releaseOf(await siteCopy(fetchImpl))
  return own ? { state: 'ready', release: own } : { state: 'unavailable' }
}

let pending: Promise<ReleaseAnswer> | undefined

/** The answer, asked once per page: the hero and the download block share it. */
export function fetchLatestRelease(): Promise<ReleaseAnswer> {
  pending ??= resolveRelease()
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

let pendingNpm: Promise<boolean> | undefined

/**
 * Whether the package is on npm, asked of the npm registry when the page opens (it allows any website to ask), so publishing needs no rebuild. The one-line
 * command and the npm link show only on a clear yes, never a command that would answer "not found". When npm cannot be reached, the build's own answer
 * (the `npm` flag of release.json) is used; with neither, it counts as not published.
 */
export function fetchNpmPublished(fetchImpl: typeof fetch = fetch): Promise<boolean> {
  const ask = async (): Promise<boolean> => {
    try {
      const response = await fetchImpl(`https://registry.npmjs.org/${NPM_PACKAGE}/latest`, { headers: { Accept: 'application/json' } })
      if (response.status === 404) return false
      if (response.ok) return true
    } catch {
      // fall through to the build's answer
    }
    return (await siteCopy(fetchImpl))?.npm === true
  }
  // asked once per page; a test passing its own fetch is never served the page's answer
  if (fetchImpl !== fetch) return ask()
  pendingNpm ??= ask()
  return pendingNpm
}
