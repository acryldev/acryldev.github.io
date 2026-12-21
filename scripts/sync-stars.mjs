// Writes public/stars.json with acryldev/acryl's star count, read with the workflow's token at build time. The header reads this file, not the
// GitHub API: an unauthenticated browser shares 60 requests an hour per address, and a busy office or our own agents use that up (the count vanished).
// The file is never committed: a build that cannot get the number FAILS (the previous deploy stays up) instead of shipping an old one. A page without the
// file hides the number (src/components/Shell.tsx), which is better than a wrong one.
import { existsSync, writeFileSync } from 'node:fs'
import { lastGood } from './last-good.mjs'

const repository = 'acryldev/acryl'
const headers = { Accept: 'application/vnd.github+json', ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}) }

/** The star count from GitHub's answer; throws when there is no whole number in it. */
export function starsOf(body) {
  const stars = body?.stargazers_count
  if (!Number.isInteger(stars) || stars < 0) throw new Error('sync-stars: no stargazers_count in the answer')
  return stars
}

if (import.meta.url === `file://${process.argv[1]}`) {
  // --soft is for the build that Vercel runs itself from the uploaded sources (it never has the runner's file, which git ignores, and has no token): it keeps a
  // file that is there, asks GitHub for the number otherwise, and without one lets the header hide the count. The workflow step before it, without --soft, is
  // the one that fails the deploy when GitHub gives no number.
  const soft = process.argv.includes('--soft')
  const target = new URL('../public/stars.json', import.meta.url)
  if (soft && existsSync(target)) {
    console.log('sync-stars: public/stars.json is there already')
  } else {
    try {
      const response = await fetch(`https://api.github.com/repos/${repository}`, { headers, signal: AbortSignal.timeout(30_000) })
      if (!response.ok) throw new Error(`sync-stars: GitHub answered ${response.status} for ${repository}`)
      const stars = starsOf(await response.json())
      writeFileSync(target, `${JSON.stringify({ repository, stars })}\n`)
      console.log(`sync-stars: ${repository} has ${stars} stars`)
    } catch (cause) {
      // GitHub cannot say (its limit is shared by the build machines of a host): the count the live site shows now is the last good one
      const previous = await lastGood('/stars.json', (value) => value?.repository === repository && Number.isInteger(value?.stars) && value.stars >= 0)
      if (previous) {
        writeFileSync(target, `${JSON.stringify({ repository, stars: previous.stars })}\n`)
        console.warn(`${cause instanceof Error ? cause.message : String(cause)}; kept the live count, ${previous.stars} stars`)
      } else if (soft) {
        console.warn(`${cause instanceof Error ? cause.message : String(cause)}; the header will hide the count`)
      } else {
        throw cause
      }
    }
  }
}
