#!/usr/bin/env node
// https://acryl.dev/llms.txt: what this site is and where an AI agent reads each project's documentation as plain markdown. Written at build time from the list
// of projects (so a project added there appears here), never committed.
import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const ORIGIN = 'https://acryl.dev'

export const SECTIONS = [
  { name: 'ACRYL', blurb: 'The framework: build apps from plugins and Blends, with an agent beside you. The main documentation.', docs: '/docs', agent: '/docs/agent', home: '/' },
  { name: 'acrylvault', blurb: 'A password vault and agent key keeper for macOS, Windows and Linux; works with any Bitwarden app. AI agents optional, off by default.', docs: '/acrylvault/docs', agent: '/acrylvault/docs/agent', home: '/acrylvault', extra: ['Install guide for agents: /acrylvault/install.md', 'Agent notes: /acrylvault/llms.txt'] },
  { name: 'ACRYL microVMs', blurb: 'Hardware-isolated micro-VMs for running untrusted code, from ordinary container images (CLI, Node.js, Python, Rust, C).', docs: '/acrylmicrovm/docs', agent: '/acrylmicrovm/docs/agent', home: '/acrylmicrovm' },
  { name: 'acrylmicrovmts', blurb: 'Secure microVMs in TypeScript: create, start, run, snapshot and destroy an environment, with the encryption core the microVM projects share.', docs: '/acrylmicrovmts/docs', agent: '/acrylmicrovmts/docs/agent', home: '/acrylmicrovmts' },
  { name: 'Blends', blurb: 'The registry of ready-made apps (Blends) and its categories; how to build and publish one is in the ACRYL documentation.', docs: '/docs/guides/create-acrylblends', agent: '/docs/agent', home: '/blends' },
]

/** The text of llms.txt: a title, a summary, then each project with its page, its documentation and the same documentation as one markdown document. */
export function llmsText(sections = SECTIONS) {
  return [
    '# acryl.dev',
    '',
    '> ACRYL: a framework for building apps from plugins and Blends, and the open-source projects around it (a password vault, hardware-isolated microVMs). Every project below has its documentation as plain markdown for agents: one document with all pages in reading order, and one file per page.',
    '',
    '## Documentation for agents (plain markdown)',
    '',
    ...sections.map((section) => `- [${section.name}](${ORIGIN}${section.agent}): ${section.blurb} All pages as one document; one page at ${ORIGIN}${section.agent}/<page>.`),
    '',
    '## Documentation for people',
    '',
    ...sections.map((section) => `- [${section.name} docs](${ORIGIN}${section.docs}): search, sidebar and page outline. Project page: ${ORIGIN}${section.home}`),
    '',
    '## Notes for agents',
    '',
    '- Addresses that end in .md or .txt answer with that file or with a real 404; they never answer with an HTML page.',
    '- Each page of the agent documents starts with its title, its address on this site and its source on GitHub.',
    ...sections.flatMap((section) => section.extra ?? []).map((line) => `- ${line.replace(/: \//, `: ${ORIGIN}/`)}`),
    '',
  ].join('\n')
}

if (import.meta.url === `file://${process.argv[1]}`) {
  await mkdir(join(root, 'public'), { recursive: true })
  await writeFile(join(root, 'public/llms.txt'), llmsText())
  console.log('llms.txt written')
}
