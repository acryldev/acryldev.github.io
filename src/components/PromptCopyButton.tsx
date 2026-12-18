import { useState } from 'react'
import { Check, Sparkles } from 'lucide-react'
import { setupPrompt } from '../lib/blend-prompt'

/** Copies one Blend's ready setup prompt and shows Copied once the clipboard write succeeds. */
export function PromptCopyButton({ id, name, className = '' }: { readonly id: string; readonly name: string; readonly className?: string }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      if (navigator.clipboard === undefined) return
      await navigator.clipboard.writeText(setupPrompt({ id, name }))
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      // Leave the button unchanged when the browser refuses clipboard access.
    }
  }
  return (
    <button
      type="button"
      data-test="copy-setup-prompt"
      onClick={() => void copy()}
      aria-label={copied ? 'Copied' : 'Copy prompt: let your agent set it up'}
      title="Copy prompt: let your agent set it up"
      className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${copied ? 'border-success/40 bg-success/10 text-success' : 'border-input bg-background text-foreground hover:bg-muted'} ${className}`}
    >
      {copied ? <Check size={14} aria-hidden="true" /> : <Sparkles size={14} aria-hidden="true" />}
      <span aria-live="polite">{copied ? 'Copied' : 'Copy prompt: let your agent set it up'}</span>
    </button>
  )
}
