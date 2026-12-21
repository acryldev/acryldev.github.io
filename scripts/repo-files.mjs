// The text files of a GitHub repository, read from its tarball at codeload.github.com: ONE request per repository and NOT the REST API, whose 60 requests
// per hour per address are shared by every build machine of a host (a Vercel build failed with "403" on its first call). Only files `keep(path)` accepts are
// kept, so the 30 MB of a repository's pictures is read once and thrown away. A minimal tar reader: 512-byte headers, octal sizes, pax `path` records.
import { createGunzip } from 'node:zlib'
import { Readable } from 'node:stream'

const text = (buffer, from, length) => {
  const slice = buffer.subarray(from, from + length)
  const end = slice.indexOf(0)
  return slice.subarray(0, end === -1 ? length : end).toString('utf8')
}

/** The entries of an uncompressed tar as { path, type, data }, `data` only for the entries `keep` accepts. */
export function* tarEntries(tar, keep = () => true) {
  let offset = 0
  let pendingPath
  while (offset + 512 <= tar.length) {
    const header = tar.subarray(offset, offset + 512)
    if (header.every((byte) => byte === 0)) return
    const size = parseInt(text(header, 124, 12).trim() || '0', 8)
    const type = String.fromCharCode(header[156] || 48)
    const prefix = text(header, 345, 155)
    let path = text(header, 0, 100)
    if (prefix && text(header, 257, 5) === 'ustar') path = `${prefix}/${path}`
    const body = offset + 512
    const next = body + Math.ceil(size / 512) * 512
    if (body + size > tar.length) throw new Error('the tarball is cut short inside a file')
    if (type === 'x' || type === 'g') {
      const records = tar.subarray(body, body + size).toString('utf8')
      const match = /(?:^|\n)\d+ path=([^\n]*)\n/.exec(records)
      if (type === 'x' && match) pendingPath = match[1]
    } else if (type === 'L') {
      pendingPath = text(tar, body, size)
    } else {
      path = pendingPath ?? path
      pendingPath = undefined
      const relative = path.split('/').slice(1).join('/') // the first folder is "<repo>-<ref>"
      if ((type === '0' || type === '\0') && relative && keep(relative)) yield { path: relative, type, data: tar.subarray(body, body + size) }
    }
    offset = next
  }
  throw new Error('the tarball ends without its end marker (cut short)')
}

/** [{ path, content }] of the repository's files at `ref` that `keep` accepts; throws when the tarball cannot be read. */
export async function fetchRepoFiles(repo, ref, keep, fetchImpl = fetch) {
  const response = await fetchImpl(`https://codeload.github.com/${repo}/tar.gz/refs/heads/${ref}`, { signal: AbortSignal.timeout(180_000) })
  if (!response.ok) throw new Error(`${repo}: codeload answered ${response.status} for the tarball`)
  const chunks = []
  for await (const chunk of Readable.from(Buffer.from(await response.arrayBuffer())).pipe(createGunzip())) chunks.push(chunk)
  return [...tarEntries(Buffer.concat(chunks), keep)].map((entry) => ({ path: entry.path, content: entry.data.toString('utf8') }))
}
