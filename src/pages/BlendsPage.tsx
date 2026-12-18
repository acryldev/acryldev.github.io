import { useEffect, useState } from 'react'
import { ArrowUpRight, Layers, ShieldCheck } from 'lucide-react'
import { BrowseByCategory } from '../components/BrowseByCategory'
import { BlendsStore } from '../components/BlendsStore'
import { BLEND_REGISTRY_SITE, fetchBlendCatalog, type BlendCatalog } from '../lib/registries'

type Load = { readonly state: 'loading' } | { readonly state: 'live'; readonly catalog: BlendCatalog } | { readonly state: 'failed'; readonly reason: string }

export function BlendsPage() {
  const [load, setLoad] = useState<Load>({ state: 'loading' })

  useEffect(() => {
    const controller = new AbortController()
    fetchBlendCatalog(controller.signal)
      .then(catalog => setLoad({ state: 'live', catalog }))
      .catch(reason => {
        if (!controller.signal.aborted) setLoad({ state: 'failed', reason: reason instanceof Error ? reason.message : 'The Blend registry did not answer.' })
      })
    return () => controller.abort()
  }, [])

  return (
    <div className="packages-page blends-page min-w-0 overflow-clip">
      <section className="directory-intro grid-surface">
        <div className="page-width">
          <p className="eyebrow"><span /> Mirrored from the ACRYL Blends registry</p>
          <h1>Blend <em>registry.</em></h1>
          <p>A Blend is an app made into a starting point: its plugins, their versions and how they are composed, saved as one <code>blend.yaml</code>. Copy the command on a Blend to make your own app from it, change it, then save and share yours. ADE, the ACRYL IDE, is one of them.</p>
          <div className="directory-trust"><span><ShieldCheck aria-hidden="true" /> Source of truth: acrylblends.github.io</span><span>Read live, never copied</span></div>
        </div>
      </section>

      {load.state === 'loading' && (
        <section className="page-width directory-section" role="status" aria-live="polite">
          <div className="empty-state"><Layers aria-hidden="true" /><h3>Reading the Blend registry...</h3></div>
        </section>
      )}

      {load.state === 'failed' && (
        <section className="page-width directory-section" role="alert">
          <div className="empty-state">
            <Layers aria-hidden="true" />
            <h3>The Blend registry did not answer</h3>
            <p title={load.reason}>Browse it directly while it is unreachable from here.</p>
            <a className="button secondary" href={BLEND_REGISTRY_SITE} target="_blank" rel="noreferrer">acrylblends.github.io <ArrowUpRight aria-hidden="true" /></a>
          </div>
        </section>
      )}

      {load.state === 'live' && (
        <>
          <BrowseByCategory taxonomy={load.catalog.taxonomy} />
          <BlendsStore entries={load.catalog.entries} taxonomy={load.catalog.taxonomy} />
        </>
      )}
    </div>
  )
}
