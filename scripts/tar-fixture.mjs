// A tiny tar.gz writer for the tests of scripts that read repository tarballs (codeload.github.com).
import { gzipSync } from 'node:zlib'

const header = (name, size, type = '0') => {
  const block = Buffer.alloc(512)
  block.write(name, 0, 100)
  block.write('0000644\0', 100)
  block.write(`${size.toString(8).padStart(11, '0')}\0`, 124)
  block.write(type, 156)
  block.write('ustar\0', 257)
  return block
}
const padded = (buffer) => Buffer.concat([buffer, Buffer.alloc((512 - (buffer.length % 512)) % 512)])

/** A tar.gz of { path: content } under a first folder like GitHub's "<repo>-main"; `cut` drops the last bytes of the tar to make a truncated archive. */
export function tarball(files, { cut = 0, endMarker = true } = {}) {
  const parts = [header('repo-main/', 0, '5')]
  for (const [path, content] of Object.entries(files)) {
    const data = Buffer.from(content)
    parts.push(header(`repo-main/${path}`, data.length), padded(data))
  }
  if (endMarker) parts.push(Buffer.alloc(1024))
  const tar = Buffer.concat(parts)
  return gzipSync(cut ? tar.subarray(0, tar.length - cut) : tar)
}

/** A fetch that answers the tarball URL with these bytes and counts what it was asked. */
export const tarballFetch = (bytes, seen = []) => async (url) => {
  seen.push(String(url))
  return { ok: true, status: 200, arrayBuffer: async () => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) }
}
