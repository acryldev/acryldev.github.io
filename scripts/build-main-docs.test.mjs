import { describe, expect, it } from 'vitest'
import { fetchMainFiles, mainProject } from './build-main-docs.mjs'
import { tarball, tarballFetch } from './tar-fixture.mjs'

describe('the main documentation source', () => {
  it('is the repository tarball, makes no api.github.com call and keeps only framework/docs/framework', async () => {
    const seen = []
    const bytes = tarball({ 'framework/docs/framework/README.md': '# Acryl\n', 'framework/docs/framework/api/routing.md': '# Routing\n', 'framework/docs/framework/LICENSE': 'MIT', 'framework/docs/framework/x.png': 'x', 'framework/other/README.md': '# no\n', 'README.md': '# root\n' })
    const files = await fetchMainFiles(tarballFetch(bytes, seen))
    expect(files.map((file) => file.rel).sort()).toEqual(['LICENSE', 'README.md', 'api/routing.md'])
    expect(seen).toEqual(['https://codeload.github.com/acryldev/acryl/tar.gz/refs/heads/main'])
  })
  it('stops the build when the tarball cannot be read or has no README', async () => {
    await expect(fetchMainFiles(async () => ({ ok: false, status: 403 }))).rejects.toThrow(/answered 403/)
    await expect(fetchMainFiles(tarballFetch(tarball({ 'framework/docs/framework/x.md': '# x\n' })))).rejects.toThrow(/no README/)
  })
  it('keeps every page, with its path in the repository, and the license as a page', () => {
    const project = mainProject([{ rel: 'README.md', content: '# Acryl\n' }, { rel: 'api/routing.md', content: '# Routing\n' }, { rel: 'LICENSE', content: 'MIT' }])
    expect(project.pages.map((page) => page.path).sort()).toEqual(['framework/docs/framework/LICENSE.md', 'framework/docs/framework/README.md', 'framework/docs/framework/api/routing.md'])
    expect(project.repo).toBe('acryldev/acryl')
  })
})
