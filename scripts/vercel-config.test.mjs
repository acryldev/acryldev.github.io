import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { llmsText } from './build-llms.mjs'

const config = JSON.parse(readFileSync(resolve(process.cwd(), 'vercel.json'), 'utf8'))
const at = (source) => config.rewrites.findIndex((rule) => rule.source === source)

describe('the routes of the plain-markdown documentation', () => {
  it('send /docs/agent and each project\'s agent address to its markdown file, before anything that could answer with the page shell', () => {
    const agent = config.rewrites.filter((rule) => /docs\/agent/.test(rule.source))
    expect(agent.map((rule) => rule.destination)).toEqual(['/docs/agent.md', '/:project/docs/agent.md', '/docs/agent/:page*.md', '/:project/docs/agent/:page*.md'])
    const catchAll = at('/(.*)')
    expect(catchAll).toBe(config.rewrites.length - 1)
    for (const rule of agent) expect(config.rewrites.indexOf(rule)).toBeLessThan(catchAll)
  })
  it('turn a request for a text file that does not exist into a 404 instead of the HTML shell', () => {
    const missing = config.rewrites.find((rule) => /\(md\|txt/.test(rule.source))
    expect(missing).toBeTruthy()
    expect(config.rewrites.indexOf(missing)).toBeLessThan(at('/(.*)'))
    expect(config.rewrites.indexOf(missing)).toBeGreaterThan(config.rewrites.findIndex((rule) => /docs\/agent/.test(rule.source)))
    expect(missing.destination).toBe('/__not_found__.txt')
  })
  it('serve the agent documents as markdown and llms.txt as text', () => {
    const types = Object.fromEntries(config.headers.map((header) => [header.source, header.headers.find((h) => h.key === 'Content-Type')?.value]))
    const agent = config.headers.filter((header) => /docs\/agent/.test(header.source))
    expect(agent).toHaveLength(4)
    for (const header of agent) expect(types[header.source]).toBe('text/markdown; charset=utf-8')
    expect(types['/llms.txt']).toBe('text/plain; charset=utf-8')
  })
  it('never apply the markdown type to a page whose address only starts like the agent one (/docs/agents/...)', () => {
    for (const header of config.headers.filter((h) => /docs\/agent/.test(h.source))) expect(header.source).not.toMatch(/\(\.\*\)docs|agent\(\.\*\)$/)
  })
})

describe('llms.txt', () => {
  it('names every project with its agent address and says what a .md address answers', () => {
    const text = llmsText()
    for (const name of ['ACRYL', 'acrylvault', 'ACRYL microVMs', 'acrylmicrovmts', 'Blends']) expect(text).toContain(`[${name}]`)
    for (const path of ['/docs/agent', '/acrylvault/docs/agent', '/acrylmicrovm/docs/agent', '/acrylmicrovmts/docs/agent']) expect(text).toContain(`https://acryl.dev${path}`)
    expect(text).toContain('never answer with an HTML page')
  })
})
