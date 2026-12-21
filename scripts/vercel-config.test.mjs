import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { llmsText } from './build-llms.mjs'

const config = JSON.parse(readFileSync(resolve(process.cwd(), 'vercel.json'), 'utf8'))
const at = (source) => config.rewrites.findIndex((rule) => rule.source === source)

const shell = config.rewrites.at(-1)
const shellPattern = new RegExp(`^${shell.source.replace(/\/\(/, '/(')}$`)
const answersWithShell = (path) => shellPattern.test(path)

describe('the routes of the plain-markdown documentation', () => {
  it('send /docs/agent and each project\'s agent address to its markdown file, before the page shell', () => {
    const agent = config.rewrites.filter((rule) => /docs\/agent/.test(rule.source) && !rule.source.includes('(?!'))
    expect(agent.map((rule) => rule.destination)).toEqual(['/docs/agent.md', '/:project/docs/agent.md', '/docs/agent/:page*.md', '/:project/docs/agent/:page*.md'])
    for (const rule of agent) expect(config.rewrites.indexOf(rule)).toBeLessThan(config.rewrites.length - 1)
    expect(shell.destination).toBe('/index.html')
  })
  it('never answer a text file or an agent address that does not exist with the HTML page shell: the shell rule does not match them, so the host says 404', () => {
    for (const path of ['/nothing-here.md', '/a/b/c.txt', '/data.json', '/sitemap.xml', '/docs/agent/missing', '/acrylvault/docs/agent/missing-page', '/docs/agent', '/acrylmicrovm/docs/agent/x/y']) expect(answersWithShell(path), path).toBe(false)
  })
  it('still answer the pages of the site with the shell', () => {
    for (const path of ['/', '/acrylvault', '/acrylvault/docs/operators/user-guide', '/docs/agents/index', '/ecosystem/plugins/x', '/blends/c/healthcare', '/docs/api/routing']) expect(answersWithShell(path), path).toBe(true)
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
