import { armControlCenterFallback, controlCenterLinkUrl, type ProtocolLaunchScope } from '../lib/blend-store'

/** The window and document side of the protocol fallback (T111). */
function browserScope(): ProtocolLaunchScope {
  return {
    onBlur: (listener) => { window.addEventListener('blur', listener); return () => { window.removeEventListener('blur', listener) } },
    onHidden: (listener) => { document.addEventListener('visibilitychange', listener); return () => { document.removeEventListener('visibilitychange', listener) } },
    isActive: () => document.visibilityState === 'visible' && document.hasFocus(),
    go: (url) => { window.location.assign(url) },
    setTimer: (fn, ms) => { const handle = window.setTimeout(fn, ms); return () => { window.clearTimeout(handle) } },
  }
}

/**
 * "Open in Control Center" (T111): an acryl://blend/<id> link, rendered only for entries Control Center can start. A left click lets the
 * browser hand the link to Control Center and arms the fallback to Control Center's download page for when no handler took it.
 */
export function OpenInControlCenter({ entry }: { entry: Parameters<typeof controlCenterLinkUrl>[0] }) {
  const href = controlCenterLinkUrl(entry)
  if (href === undefined) return null
  return (
    <a
      href={href}
      data-test="open-in-control-center"
      onClick={(event) => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.defaultPrevented) return
        armControlCenterFallback(browserScope())
      }}
      className="inline-flex h-9 items-center justify-center rounded-lg border border-input bg-background px-3.5 text-sm font-semibold text-foreground hover:bg-muted"
    >
      Open in Control Center
    </a>
  )
}
