export interface DocHeading { depth: number; text: string; id: string }
export interface DocPage { key: string; path: string; title: string; order?: number; headings: DocHeading[]; markdown: string }
export interface DocNode { title: string; key?: string; order?: number; children?: DocNode[] }
export interface DocProject {
  slug: string
  title: string
  repo: string
  branch: string
  basePath: string
  /** Where the plain-markdown versions live (default: basePath + /agent). */
  agentBase?: string
  pages: DocPage[]
  tree: DocNode[]
}
export type ResolvedLink = { kind: 'anchor' | 'external' | 'asset'; href: string } | { kind: 'page'; href: string; key: string }

export function slugOf(text: string): string
export class Slugger { slug(text: string): string }
export function stripInline(text: string): string
export function splitFrontmatter(markdown: string): { body: string; data: Record<string, string> }
export function headingsOf(markdown: string): Array<DocHeading & { line: number }>
export function titleOf(markdown: string, fallback: string, data?: Record<string, string>): string
export function isDocPath(path: string): boolean
export function keyOf(path: string, hasDocsIndex: boolean): string
export function buildProject(input: {
  slug: string
  title: string
  repo: string
  branch?: string
  basePath?: string
  files: Array<{ path: string; content: string }>
  sidebar?: unknown
}): DocProject
export function flatKeys(tree: DocNode[]): string[]
export const rawUrl: (project: Pick<DocProject, 'repo' | 'branch'>, path: string) => string
export const blobUrl: (project: Pick<DocProject, 'repo' | 'branch'>, path: string) => string
export const editUrl: (project: Pick<DocProject, 'repo' | 'branch'>, path: string) => string
export const pageUrl: (project: Pick<DocProject, 'basePath'>, key: string) => string
export function resolveLink(project: Pick<DocProject, 'repo' | 'branch' | 'basePath' | 'pages'>, fromPath: string, href: string): ResolvedLink
export const agentPageUrl: (project: Pick<DocProject, 'basePath' | 'agentBase'>, key: string) => string
export const agentAllUrl: (project: Pick<DocProject, 'basePath' | 'agentBase'>) => string
export function agentPage(project: DocProject, page: DocPage): string
export function agentAll(project: DocProject): string
export function stripComments(markdown: string): string
