import { describe, expect, it } from 'vitest'
import { fetchRepoFiles } from './repo-files.mjs'
import { tarball, tarballFetch } from './tar-fixture.mjs'

const md = (path) => path.endsWith('.md')

describe('the files of a repository, read from its tarball', () => {
  it('keeps the accepted files, with their path inside the repository', async () => {
    const seen = []
    const files = await fetchRepoFiles('acryldev/demo', 'main', md, tarballFetch(tarball({ 'README.md': '# a\n', 'docs/b.md': '# b\n', 'logo.png': 'x', 'docs/deep/c.md': '# c\n' }), seen))
    expect(files.map((file) => file.path).sort()).toEqual(['README.md', 'docs/b.md', 'docs/deep/c.md'])
    expect(files.find((file) => file.path === 'docs/b.md').content).toBe('# b\n')
    expect(seen).toEqual(['https://codeload.github.com/acryldev/demo/tar.gz/refs/heads/main'])
  })
  it('fails loudly on a refused, cut-short or ended-without-marker tarball', async () => {
    await expect(fetchRepoFiles('a/b', 'main', md, async () => ({ ok: false, status: 404 }))).rejects.toThrow(/answered 404/)
    const files = { 'README.md': '# a\n'.repeat(400), 'docs/b.md': '# b\n'.repeat(400) }
    await expect(fetchRepoFiles('a/b', 'main', md, tarballFetch(tarball(files, { cut: 1700 })))).rejects.toThrow()
    await expect(fetchRepoFiles('a/b', 'main', md, tarballFetch(tarball(files, { endMarker: false })))).rejects.toThrow(/end marker/)
    const gz = tarball(files)
    await expect(fetchRepoFiles('a/b', 'main', md, tarballFetch(gz.subarray(0, gz.length - 40)))).rejects.toThrow()
  })
})
