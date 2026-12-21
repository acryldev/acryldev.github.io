import { describe, expect, it } from 'vitest'
import { fetchFiles } from './sync-project-docs.mjs'
import { tarball, tarballFetch } from './tar-fixture.mjs'

describe('the project docs source', () => {
  it('reads one tarball per repository and makes NO api.github.com call', async () => {
    const seen = []
    const files = await fetchFiles('acryldev/demo', 'main', tarballFetch(tarball({ 'README.md': '# r\n', 'docs/a.md': '# a\n', 'docs/_sidebar.json': '[]', 'src/x.ts': 'no' }), seen))
    expect(files.map((file) => file.path).sort()).toEqual(['README.md', 'docs/_sidebar.json', 'docs/a.md'])
    expect(seen).toEqual(['https://codeload.github.com/acryldev/demo/tar.gz/refs/heads/main'])
    expect(seen.some((url) => url.includes('api.github.com'))).toBe(false)
  })
  it('stops when there is no README to start from', async () => {
    await expect(fetchFiles('acryldev/demo', 'main', tarballFetch(tarball({ 'docs/a.md': '# a\n' })))).rejects.toThrow(/no README/)
  })
})
