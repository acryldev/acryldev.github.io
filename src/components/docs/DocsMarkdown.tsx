import { Check, Copy } from 'lucide-react'
import { Children, isValidElement, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'
import rehypeHighlight from 'rehype-highlight'
import remarkGfm from 'remark-gfm'
import { Slugger, resolveLink, type DocProject } from '../../lib/docs-core.mjs'

interface HastNode { type: string; tagName?: string; value?: string; properties?: Record<string, unknown>; children?: HastNode[] }

const textOfNode = (node: HastNode): string => (node.type === 'text' ? (node.value ?? '') : (node.children ?? []).map(textOfNode).join(''))

/** Gives every heading the id GitHub would give it, so a link written for GitHub, a search result and an "on this page" entry all land on the same heading. */
function rehypeHeadingIds() {
  return (tree: HastNode) => {
    const slugger = new Slugger()
    const walk = (node: HastNode) => {
      if (node.type === 'element' && node.tagName && /^h[1-6]$/.test(node.tagName)) node.properties = { ...node.properties, id: slugger.slug(textOfNode(node)) }
      for (const child of node.children ?? []) walk(child)
    }
    walk(tree)
  }
}

const textOfChildren = (children: ReactNode): string =>
  Children.toArray(children)
    .map((child) => (typeof child === 'string' || typeof child === 'number' ? String(child) : isValidElement<{ children?: ReactNode }>(child) ? textOfChildren(child.props.children) : ''))
    .join('')

/** A code block with its language and a Copy button. */
function CodeBlock({ children }: { readonly children?: ReactNode }) {
  const [copied, setCopied] = useState(false)
  const code = Children.toArray(children).find((child) => isValidElement<{ className?: string }>(child))
  const language = isValidElement<{ className?: string }>(code) ? /language-([\w-]+)/.exec(code.props.className ?? '')?.[1] : undefined
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(textOfChildren(children).replace(/\n$/, ''))
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      // the browser refused the clipboard: nothing to do, the text can still be selected
    }
  }
  return (
    <div className="pdocs-code">
      <div className="pdocs-code-bar">
        <span>{language ?? ''}</span>
        <button type="button" onClick={() => void copy()} aria-label="Copy the code">
          {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />} {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre>{children}</pre>
    </div>
  )
}

/** One page of markdown: links between pages become site links, images come from the repository, code is highlighted and copyable. */
export function DocsMarkdown({ project, path, children }: { readonly project: DocProject; readonly path: string; readonly children: string }) {
  return (
    <div className="md-doc pdocs-md">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeHeadingIds, [rehypeHighlight, { detect: false, ignoreMissing: true }]]}
        components={{
          a({ href = '', children: label }) {
            const target = resolveLink(project, path, href)
            if (target.kind === 'page') return <Link to={target.href}>{label}</Link>
            if (target.kind === 'anchor') return <a href={target.href}>{label}</a>
            return <a href={target.href} target="_blank" rel="noreferrer">{label}</a>
          },
          img({ src = '', alt = '' }) {
            const target = resolveLink(project, path, src)
            return <img src={target.href} alt={alt} loading="lazy" />
          },
          pre: ({ children: inner }) => <CodeBlock>{inner}</CodeBlock>,
          table: ({ children: inner }) => <div className="pdocs-table"><table>{inner}</table></div>,
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  )
}
