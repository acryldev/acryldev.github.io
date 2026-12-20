import { Check, Copy } from 'lucide-react'
import { useState } from 'react'

/** One command on one line with a copy button, as at the foot of a catalog card. */
export function CopyLine({ command, label, disabled = false }: { readonly command: string; readonly label: string; readonly disabled?: boolean }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    await navigator.clipboard.writeText(command)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1800)
  }
  return (
    <div className="package-install">
      <code title={command}><span>$</span>{command}</code>
      <button type="button" onClick={() => void copy()} aria-label={label} disabled={disabled}>
        {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
        <span>{copied ? 'Copied' : 'Copy'}</span>
      </button>
    </div>
  )
}
