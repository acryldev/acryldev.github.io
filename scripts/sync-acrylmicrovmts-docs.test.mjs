import { describe, expect, it } from 'vitest'
import { fetchSource } from './sync-acrylmicrovmts-docs.mjs'

const answering = (status, body) => async () => ({ ok: status === 200, status, text: async () => body })

describe('the served install guide', () => {
  it('is the text of its source file', async () => {
    const body = '# ACRYL Vault agent install guide\n\nFollow the steps in order for this computer.\n'
    await expect(fetchSource('docs/install.md', answering(200, body))).resolves.toBe(body)
  })
  it('stops the build when the source is missing or empty, so no dead link is deployed', async () => {
    await expect(fetchSource('docs/install.md', answering(404, ''))).rejects.toThrow(/answered 404/)
    await expect(fetchSource('docs/llms.txt', answering(200, ' '))).rejects.toThrow(/is empty/)
  })
})
