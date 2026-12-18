import { describe, expect, test } from 'vitest'
import { NODE_ENGINE_RANGE, folderForBlend, setupPrompt } from './blend-prompt'

const blends = [
  { id: 'acryl.ade', name: 'ACRYL ADE', folder: 'acryl-ade' },
  { id: 'acrylblends.daw', name: 'ACRYLDAW', folder: 'acryldaw' },
  { id: 'inboxxobni.team-notes', name: 'Team Notes', folder: 'team-notes' },
]

const normalize = (prompt: string, blend: { id: string; name: string; folder: string }) =>
  prompt
    .replace(`Set up the "${blend.name}" ACRYL Blend (\`${blend.id}\`) locally.`, 'Set up the "BLEND_NAME" ACRYL Blend (`BLEND_ID`) locally.')
    .replace(`./${blend.folder}`, './BLEND_FOLDER')
    .replace(`@acryldev/blends@latest ${blend.folder} -- --from ${blend.id}`, '@acryldev/blends@latest BLEND_FOLDER -- --from BLEND_ID')
    .replace(`\`cd ${blend.folder}\``, '`cd BLEND_FOLDER`')

describe('Blend setup prompt', () => {
  test('names each Blend, its folder and its exact --from command', () => {
    for (const blend of blends) {
      const prompt = setupPrompt(blend)
      expect(prompt).toContain(`"${blend.name}"`)
      expect(prompt).toContain(`\`${blend.id}\``)
      expect(prompt).toContain(`npm create @acryldev/blends@latest ${blend.folder} -- --from ${blend.id}`)
      expect(prompt).toContain(`./${blend.folder}`)
    }
  })

  test('contains the OS branches, real Node range and every setup step', () => {
    for (const blend of blends) {
      const prompt = setupPrompt(blend)
      for (const phrase of [
        'macOS or Linux (bash/zsh)',
        'Windows (PowerShell)',
        'npm.cmd',
        'npx.cmd',
        'node --version',
        'process.features.typescript',
        'strip or transform',
        NODE_ENGINE_RANGE,
        'engines.node',
        '@acryldev/blends',
        'nodejs.org',
        'brew install node',
        'winget install OpenJS.NodeJS.LTS',
        'nvm',
        'corepack enable',
        'pnpm',
        'README.md',
        'npm install',
        'npm run dev',
        'npm run desktop',
        'sudo',
        'API keys',
      ]) expect(prompt).toContain(phrase)
      expect(prompt.split('\n')).toHaveLength(27)
    }
  })

  test('stays the same for every Blend apart from name, id and folder', () => {
    const first = normalize(setupPrompt(blends[0]!), blends[0]!)
    for (const blend of blends.slice(1)) expect(normalize(setupPrompt(blend), blend)).toBe(first)
  })

  test('uses the engines.node range from @acryldev/blends\' package.json', () => {
    expect(NODE_ENGINE_RANGE).toBe('>=22.19.0')
  })

  test('derives short safe folder names', () => {
    expect(folderForBlend('ACRYL ADE')).toBe('acryl-ade')
    expect(folderForBlend('ACRYLDAW')).toBe('acryldaw')
    expect(folderForBlend('Team Notes')).toBe('team-notes')
    expect(folderForBlend('  ***  ')).toBe('blend-app')
    expect(folderForBlend('A very long Blend name that keeps going and going beyond forty characters').length).toBeLessThanOrEqual(40)
  })
})
