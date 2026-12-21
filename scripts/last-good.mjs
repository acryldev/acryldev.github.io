// The last good value of a file the site writes at build time, read from the site that is live now. A build that cannot ask GitHub (its 60 requests an hour per
// address are shared by every build machine of a host) keeps what the previous deploy said instead of shipping an empty value. `accept` says what a good value
// looks like; anything else (a 404 page, an old shape) is no value, and the caller then decides (fail, or let the page ask for itself).
export const LIVE_ORIGIN = process.env.LIVE_ORIGIN ?? 'https://acryl.dev'

/** The parsed JSON at `path` of the live site when `accept(value)` is true; otherwise undefined. Never throws. */
export async function lastGood(path, accept, fetchImpl = fetch) {
  try {
    const response = await fetchImpl(`${LIVE_ORIGIN}${path}`, { signal: AbortSignal.timeout(20_000) })
    if (!response.ok) return undefined
    const value = JSON.parse(await response.text())
    return accept(value) ? value : undefined
  } catch {
    return undefined
  }
}
