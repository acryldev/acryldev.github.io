import { describe, expect, it } from 'vitest'
import { listMedia } from './sync-acrylvault-media.mjs'

const manifest = (text, status = 200) => async () => ({ ok: status === 200, status, text: async () => text })

describe('the media of the acrylvault page', () => {
  it('are the files its manifest lists, pictures and films only', async () => {
    const names = await listMedia(manifest('# manifest\n\n| File | Size | What |\n|---|---|---|\n| `items-desktop-light.png` | 1440x900 | Items |\n| `how-it-works.mp4` | 1920x1080 | film |\n| `notes.md` | - | x |\n| `items-desktop-light.png` | 1440x900 | again |\n'))
    expect(names.sort()).toEqual(['how-it-works.mp4', 'items-desktop-light.png'])
  })
  it('stop the build when the manifest cannot be read or lists nothing', async () => {
    await expect(listMedia(manifest('', 404))).rejects.toThrow(/answered 404/)
    await expect(listMedia(manifest('# empty'))).rejects.toThrow(/lists no files/)
  })
})
