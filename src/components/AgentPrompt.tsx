import { Bot, Check, Copy } from 'lucide-react'
import { useEffect, useState } from 'react'
import { fetchAgentPrompt } from '../lib/vault-release'

/** The setup prompt, read live from its one source file in the engine repository; null while it loads or when it cannot be read. */
function usePrompt(): string | null {
  const [prompt, setPrompt] = useState<string | null>(null)
  useEffect(() => {
    let live = true
    void fetchAgentPrompt().then((text) => { if (live) setPrompt(text) })
    return () => { live = false }
  }, [])
  return prompt
}

function useCopy(text: string) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    await navigator.clipboard.writeText(text)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1800)
  }
  return { copied, copy }
}

/** A button beside Download that copies the whole prompt; absent when the prompt cannot be read. */
export function AgentPromptButton() {
  const prompt = usePrompt()
  const { copied, copy } = useCopy(prompt ?? '')
  if (prompt === null) return null
  return (
    <button type="button" className="button secondary" onClick={() => void copy()}>
      {copied ? <Check aria-hidden="true" /> : <Bot aria-hidden="true" />} {copied ? 'Copied: paste it into your agent' : 'Copy prompt for your AI agent'}
    </button>
  )
}

/** The prompt itself with a Copy button: paste it into Claude Code, DeepSeek or another agent, and it does the install. */
export function AgentPromptBox() {
  const prompt = usePrompt()
  const { copied, copy } = useCopy(prompt ?? '')
  if (prompt === null) return <p className="agent-prompt-missing" role="status">The prompt could not be loaded just now. It is in the <a href="https://github.com/acryldev/acrylmicrovmts/blob/main/docs/agent-setup-prompt.md" target="_blank" rel="noreferrer">repository</a>.</p>
  return (
    <div className="agent-prompt">
      <pre><code>{prompt}</code></pre>
      <button type="button" className="button" onClick={() => void copy()}>{copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />} {copied ? 'Copied' : 'Copy the prompt'}</button>
    </div>
  )
}
