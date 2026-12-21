import { ChevronRight } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { pageUrl, type DocNode, type DocProject } from '../../lib/docs-core.mjs'

const holds = (node: DocNode, key: string): boolean => node.key === key || (node.children ?? []).some((child) => holds(child, key))

function Node({ project, node, current, depth }: { readonly project: DocProject; readonly node: DocNode; readonly current: string; readonly depth: number }) {
  const children = node.children ?? []
  const [open, setOpen] = useState(() => holds(node, current))
  // going to a page inside a closed group (by a link, the pager or a search result) opens the group
  useEffect(() => { if (holds(node, current)) setOpen(true) }, [node, current])
  if (children.length === 0 && node.key !== undefined) {
    return <Link className="pdocs-leaf" style={{ paddingLeft: 12 + depth * 14 }} to={pageUrl(project, node.key)} aria-current={node.key === current ? 'page' : undefined}>{node.title}</Link>
  }
  return (
    <div className="pdocs-group">
      <div className="pdocs-group-row" style={{ paddingLeft: 4 + depth * 14 }}>
        <button type="button" className="pdocs-toggle" aria-expanded={open} aria-label={`${open ? 'Collapse' : 'Expand'} ${node.title}`} onClick={() => setOpen(!open)}>
          <ChevronRight aria-hidden="true" data-open={open} />
        </button>
        {node.key === undefined
          ? <button type="button" className="pdocs-group-title" onClick={() => setOpen(!open)}>{node.title}</button>
          : <Link className="pdocs-group-title" to={pageUrl(project, node.key)} aria-current={node.key === current ? 'page' : undefined} onClick={() => setOpen(true)}>{node.title}</Link>}
      </div>
      {open ? children.map((child) => <Node key={`${child.key ?? child.title}`} project={project} node={child} current={current} depth={depth + 1} />) : null}
    </div>
  )
}

/** The pages of a project by topic: folders are groups that open and close, the page being read is marked and its groups are open. */
export function DocsSidebar({ project, current }: { readonly project: DocProject; readonly current: string }) {
  return (
    <nav aria-label={`${project.title} documentation`} className="pdocs-tree">
      {project.tree.map((node) => <Node key={`${node.key ?? node.title}`} project={project} node={node} current={current} depth={0} />)}
    </nav>
  )
}
