import { describe, expect, it } from 'vitest'
import { fetchMainFiles, mainProject } from './build-main-docs.mjs'

const answer = (ok, body, status = ok ? 200 : 500) => ({ ok, status, json: async () => body, text: async () => body })

describe('the main documentation source', () => {
  it('is the repository, read through its file list and raw files', async () => {
    const seen = []
    const fetchImpl = async (url) => {
      seen.push(String(url))
      if (String(url).includes('api.github.com')) return answer(true, { truncated: false, tree: [{ type: 'blob', path: 'README.md' }, { type: 'blob', path: 'api/routing.md' }, { type: 'blob', path: 'LICENSE' }, { type: 'blob', path: 'x.png' }, { type: 'tree', path: 'api' }] })
      return answer(true, `# ${String(url).split('/').pop()}\n`)
    }
    const files = await fetchMainFiles(fetchImpl, '')
    expect(files.map((file) => file.rel).sort()).toEqual(['LICENSE', 'README.md', 'api/routing.md'])
    expect(seen.some((url) => url.includes('/acryldev/acryl/main/framework/docs/framework/api/routing.md'))).toBe(true)
    expect(seen.filter((url) => url.includes('api.github.com'))).toHaveLength(1) // the one file-list request; the 60 per hour limit counts only API calls
  })
  it('stops the build when the list cannot be read or has no README', async () => {
    await expect(fetchMainFiles(async () => answer(false, {}, 403), '')).rejects.toThrow(/answered 403/)
    await expect(fetchMainFiles(async () => answer(true, { tree: [{ type: 'blob', path: 'x.md' }] }), '')).rejects.toThrow(/no README/)
  })
  it('keeps every page, with its path in the repository, and the license as a page', () => {
    const project = mainProject([{ rel: 'README.md', content: '# Acryl\n' }, { rel: 'api/routing.md', content: '# Routing\n' }, { rel: 'LICENSE', content: 'MIT' }])
    expect(project.pages.map((page) => page.path).sort()).toEqual(['framework/docs/framework/LICENSE.md', 'framework/docs/framework/README.md', 'framework/docs/framework/api/routing.md'])
    expect(project.repo).toBe('acryldev/acryl')
  })
})
