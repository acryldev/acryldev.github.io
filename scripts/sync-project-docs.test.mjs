import { describe, expect, it } from 'vitest'
import { fetchFiles } from './sync-project-docs.mjs'

describe('the project docs source', () => {
  it('asks GitHub\'s API once per repository (the file list) and reads every file from raw.githubusercontent.com', async () => {
    const seen = []
    const fetchImpl = async (url) => {
      seen.push(String(url))
      if (String(url).includes('api.github.com')) return { ok: true, status: 200, json: async () => ({ truncated: false, tree: [{ type: 'blob', path: 'README.md' }, { type: 'blob', path: 'docs/a.md' }, { type: 'blob', path: 'docs/b.md' }] }) }
      return { ok: true, status: 200, text: async () => '# x\n' }
    }
    await fetchFiles('acryldev/demo', 'main', fetchImpl, 'token')
    expect(seen.filter((url) => url.includes('api.github.com'))).toEqual(['https://api.github.com/repos/acryldev/demo/git/trees/main?recursive=1'])
    expect(seen.filter((url) => url.includes('raw.githubusercontent.com')).length).toBeGreaterThan(1)
  })
})
