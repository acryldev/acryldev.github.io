import type { MouseEvent } from 'react'
import {
  ArrowUpRight,
  BookOpen,
  Bot,
  Box,
  FileCheck2,
  GitBranch,
  Download,
  Github,
  KeyRound,
  Layers,
  Link2,
  Lock,
  Package,
  Play,
  Tag,
  ShieldCheck,
} from 'lucide-react'
import { CopyLine } from '../components/CopyLine'
import { AgentPromptBox, AgentPromptButton } from '../components/AgentPrompt'
import { VaultDownload, VaultHeroDownload, VaultHeroNote } from '../components/VaultDownload'

const repo = 'https://github.com/acryldev/acrylmicrovmts'
const docs = `${repo}/tree/main/docs`
const npmPackage = 'https://www.npmjs.com/package/acrylmicrovmts'
const latestRelease = `${repo}/releases/latest`
const vaultGuide = `${repo}/blob/main/docs/README.md`
const vaultBitwarden = `${vaultGuide}#use-with-bitwarden-apps`
const vaultAgents = `${vaultGuide}#connect-an-agent`
const howTo = `${repo}/blob/main/docs/operators/how-to-use.md`
const protocol = `${repo}/blob/main/docs/operators/protocol.md`
const threat = `${repo}/blob/main/docs/operators/threat-model.md`
const decisions = `${repo}/blob/main/docs/operators/decisions.md`
const broker = `${repo}/blob/main/docs/operators/agent-broker.md`
const vaultServer = `${repo}/blob/main/docs/operators/vault-server.md`
const walkthrough = `${repo}/tree/main/examples`

const vaultCommand = 'npx acrylmicrovmts up'

/** The explainer plays on this page, from its start: the button goes to the film instead of sending a file to download. */
function playExplainer(event: MouseEvent<HTMLAnchorElement>) {
  const film = document.getElementById('explainer-video') as HTMLVideoElement | null
  if (!film) return
  event.preventDefault()
  film.scrollIntoView({ behavior: 'smooth', block: 'center' })
  film.currentTime = 0
  void film.play().catch(() => undefined)
}

const ideas = [
  {
    icon: KeyRound,
    title: 'One password, one key',
    body: 'OPAQUE turns the password into an exportKey on the client. The server stores a registration record that is not a password hash, and it never sees the key.',
  },
  {
    icon: Layers,
    title: 'Wrap one key, derive the rest',
    body: 'A workspace key is wrapped once per device. Folder, snapshot and title keys are derived along a published trace, so a new snapshot gets a new key at no distribution cost.',
  },
  {
    icon: GitBranch,
    title: 'Signed logs, not trusted rows',
    body: 'Devices, membership and share devices live in append-only logs. Every event signs its position in the chain and is re-checked by the same reducer on the server.',
  },
  {
    icon: ShieldCheck,
    title: 'Verify what you cannot read',
    body: 'The relay checks signatures, per-writer clocks, snapshot ancestry and the key generation. It does all of that on ciphertext, and refuses anything it cannot verify.',
  },
  {
    icon: Link2,
    title: 'A link is a key in the fragment',
    body: 'A capability link is a virtual device on the document chain. The secret rides in the URL fragment, which browsers never send, so the server cannot open its own link.',
  },
  {
    icon: FileCheck2,
    title: 'An audit trail you can check',
    body: 'Agent and box events are hash-chained and signed. A third party verifies order and authorship offline, without trusting the operator.',
  },
] as const

const inside = [
  { icon: KeyRound, title: 'Your vault', body: 'Your logins, notes and keys, in folders, with copy buttons. Locked with one master password that only you know.' },
  { icon: Bot, title: 'Optional: a keeper for your AI agents', body: 'Off until you turn on "Let AI agents use selected keys" in Settings. Then an agent can use a key for one job without ever seeing it: the app (its "broker") adds the key to allowed requests only, and you decide what each agent may do.' },
  { icon: Lock, title: 'Locked before it is saved', body: 'Your master password never leaves your computer and is never stored. Items are encrypted here first, so a stolen file shows only scrambled data. (This is called zero-knowledge encryption.)' },
  { icon: Box, title: 'Sealed from other programs', body: 'Where your computer allows it (a Mac with an Apple chip, or Linux), the vault runs inside a tiny sealed computer (a "microVM"), so other programs cannot reach into it. Where it does not, the app says so plainly.' },
  { icon: ShieldCheck, title: 'Every use is written down', body: 'The Activity page lists each time an agent used a key and each time it was refused, signed so that nobody can change the list quietly.' },
  { icon: Layers, title: 'Nothing else to set up', body: 'No Node, no terminal, no ports, no certificates. It can start with your computer, lives in the menu bar or tray, and updates itself only when you say yes.' },
] as const

const steps = [
  ["01", "Account", "Register, log in, unwrap the main device. The password never leaves the client."],
  ["02", "Workspace", "Create a chain, invite with a capability seed, accept, then advance the member-devices proof."],
  ["03", "Document", "Derive a snapshot key from the workspace key, take a snapshot, send clocked updates."],
  ["04", "Share", "Mint a virtual device, put its key in a fragment, hand out a link; revoke by rotating."],
] as const

const screens = [
  ['/acrylmicrovmts/04-encrypted-relay.png', 'Two clients syncing through a relay that holds ciphertext, with presence on a separate channel.'],
  ['/acrylmicrovmts/05-capability-link.png', 'A capability link: the visitor reads through the fragment key; the server holds a token it cannot open.'],
  ['/acrylmicrovmts/03-signed-logs.png', 'The workspace chain and the member-devices proof that pins every log head at one clock.'],
  ['/acrylmicrovmts/06-server-view.png', 'The operator view: registration records, wrapped keys, snapshots, updates and zero plaintext bytes.'],
] as const

const stands = [
  { status: 'shipped', title: 'A working library', body: 'Five modules, 189 tests, a strict typecheck and a build that emits ESM plus declarations. The core entry has no Node-only imports.' },
  { status: 'shipped', title: 'A browser demo', body: 'The screenshots on this page come from a page that runs the whole protocol in one tab, including the server.' },
  { status: 'planned', title: 'An external review', body: 'No audit yet. The protocol is small enough to review in an afternoon, and that review is the next gate before tenants.' },
  { status: 'planned', title: 'Golden vectors', body: 'A file of input to bytes so a second implementation can be checked against docs/operators/protocol.md. Not written yet.' },
] as const

const docLinks = [
  ['Vault guide', vaultGuide, 'Install in 3 steps, Bitwarden apps, agents, backup and restore, troubleshooting and security in plain words.'],
  ['Agent broker', broker, 'Credentials an agent may use but cannot read: policy, tokens, guarantees and limits.'],
  ['How to use it', howTo, 'The API tour, recipes, and the gotchas that will bite you.'],
  ['Protocol', protocol, 'Normative: byte layouts, AAD, signature domains, clocks, error registry.'],
  ['Threat model', threat, 'Four trust tiers, and what each one is allowed to claim.'],
  ['Decisions', decisions, 'Thirteen ADRs, including where this deliberately differs from prior art.'],
] as const

function VaultShot({ name, alt, eager = false }: { readonly name: string; readonly alt: string; readonly eager?: boolean }) {
  const base = `/acrylmicrovmts/vault/${name}`
  return (
    <span className="vault-shot">
      <img className="vault-desktop vault-light" src={`${base}-desktop-light.png`} alt={alt} loading={eager ? 'eager' : 'lazy'} />
      <img className="vault-desktop vault-dark" src={`${base}-desktop-dark.png`} alt="" aria-hidden="true" loading="lazy" />
      <img className="vault-phone vault-light" src={`${base}-phone-light.png`} alt={alt} loading={eager ? 'eager' : 'lazy'} />
      <img className="vault-phone vault-dark" src={`${base}-phone-dark.png`} alt="" aria-hidden="true" loading="lazy" />
    </span>
  )
}

function Code({ label, lines }: { readonly label: string; readonly lines: readonly string[] }) {
  return (
    <div className="guide-code">
      <p className="guide-code-label">{label}</p>
      <pre><code>{lines.join('\n')}</code></pre>
    </div>
  )
}

export function AcrylMicrovmtsPage() {
  return (
    <>
      <section className="home-hero grid-surface">
        <div className="page-width hero-content mvt-hero">
          <div>
            <p className="eyebrow">acrylmicrovmts <span className="status-tag building">prototype</span></p>
            <h1>Your passwords and keys,<br /><strong className="spectrum-text">yours alone.</strong></h1>
            <p className="hero-lede">
              acrylmicrovmts is a password vault that lives on your own computer. Download it, open it, choose
              one password. Everything is locked before it is saved, so nobody else can read it. Not even us.
              AI agents are optional: off until you turn them on.
            </p>
            <div className="hero-cta">
              <VaultHeroDownload />
              <AgentPromptButton />
            </div>
            <VaultHeroNote />
            <div className="mv-try hero-command">
              <CopyLine command={vaultCommand} label="Copy the acrylmicrovmts install command" />
              <p>Needs Node 20 or newer. Prints your address and setup code.</p>
            </div>
            <ul className="hero-links">
              <li><a href={repo} target="_blank" rel="noreferrer"><Github aria-hidden="true" /> GitHub</a></li>
              <li><a href={npmPackage} target="_blank" rel="noreferrer"><Package aria-hidden="true" /> npm</a></li>
              <li><a href={vaultGuide} target="_blank" rel="noreferrer"><BookOpen aria-hidden="true" /> Docs</a></li>
              <li><a href={latestRelease} target="_blank" rel="noreferrer"><Tag aria-hidden="true" /> Latest release</a></li>
            </ul>
          </div>
          <figure className="hero-film mvt-film">
            <VaultShot name="items" alt="acrylmicrovmts: the Items page of your vault, with encrypted login items, folders and copy buttons" eager />
            <figcaption>Your items, in the app or in any Bitwarden app. Light and dark, desktop and phone.</figcaption>
          </figure>
        </div>
      </section>

      <section className="home-band page-width vault-section" id="start" aria-labelledby="start-title">
        <div className="section-intro">
          <div>
            <p className="eyebrow">Start</p>
            <h2 id="start-title">Three ways in.<br /><span className="spectrum-text">Pick the easiest.</span></h2>
          </div>
          <p>Most people download the app. If you already work with an AI agent, let it do the work. If you build things, run one command.</p>
        </div>

        <div className="mvt-ways">
          <article className="way-card" id="download">
            <h3>1. Download the app</h3>
            <p>Click, open the file, choose a master password. That is all: no terminal, no Node, no settings.</p>
            <VaultDownload />
          </article>

          <article className="way-card" id="agent">
            <h3>2. Let your AI agent do it</h3>
            <p>Copy this, paste it into Claude Code, DeepSeek or any agent that can run commands. It downloads and installs the app and opens it, so you can choose your password. It never asks for your password. Agent access is off until you turn on "Let AI agents use selected keys" in Settings.</p>
            <AgentPromptBox />
            <p className="agent-links">The guide the prompt points to: <a href="/acrylmicrovmts/install.md">install.md</a> · <a href="/acrylmicrovmts/llms.txt">llms.txt</a></p>
          </article>

          <article className="way-card" id="source">
            <h3>3. Run one command, or build from source</h3>
            <p>For developers. Needs Node 20 or newer.</p>
            <Code label="Run it, no clone" lines={['$ npx acrylmicrovmts up']} />
            <Code label="Build it from source" lines={[
              '$ git clone https://github.com/acryldev/acrylmicrovmts',
              '$ cd acrylmicrovmts && npm install && npm run build',
              '$ node dist/cli.js up',
            ]} />
            <p>Both start the vault and the broker on your computer and print the address and a one-time setup code. <a href="#vault">The three steps with pictures</a>.</p>
          </article>
        </div>
      </section>

      <section className="home-band page-width" id="inside" aria-labelledby="inside-title">
        <div className="section-intro">
          <div>
            <p className="eyebrow">What is in the app</p>
            <h2 id="inside-title">Everything in one app.<br /><span className="spectrum-text">Nothing else to install.</span></h2>
          </div>
          <p>The app carries its own engine. You do not need a server, a database, a terminal or an account with us.</p>
        </div>
        <div className="atoms-grid">
          {inside.map((item) => (
            <article className="atom-card" key={item.title}>
              <div><item.icon aria-hidden="true" /></div>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="home-band page-width" id="bitwarden" aria-labelledby="bitwarden-title">
        <div className="section-intro">
          <div>
            <p className="eyebrow">Use it</p>
            <h2 id="bitwarden-title">Our app, or the<br /><span className="spectrum-text">Bitwarden app you have.</span></h2>
          </div>
          <p>
            acrylmicrovmts speaks the same language as Bitwarden. Use our app and web page, or point any Bitwarden
            app (desktop, phone, browser extension, command line) at your vault. Your items are the same in all of them.
          </p>
        </div>
        <ol className="vault-steps">
          <li>
            <span className="vault-step-num">01</span>
            <h3>Open the app</h3>
            <p>The first screen says <strong>Create your vault</strong>. Choose a master password you will remember: it cannot be reset, because nobody else has it.</p>
          </li>
          <li>
            <span className="vault-step-num">02</span>
            <h3>Add your items</h3>
            <p>Logins, notes and keys, in folders, with copy buttons. Or bring them from another password manager.</p>
          </li>
          <li>
            <span className="vault-step-num">03</span>
            <h3>Connect what you use</h3>
            <p>In a Bitwarden app, choose a self-hosted server and paste the address from the app's Settings. To let an AI agent use a key, turn on "Let AI agents use selected keys" in Settings first: agents are off until you do.</p>
            <ul className="vault-step-links">
              <li><a href={vaultBitwarden} target="_blank" rel="noreferrer">Use with Bitwarden <ArrowUpRight aria-hidden="true" /></a></li>
              <li><a href={vaultAgents} target="_blank" rel="noreferrer">Connect an agent <ArrowUpRight aria-hidden="true" /></a></li>
            </ul>
          </li>
        </ol>
        <div className="vault-gallery">
          <figure>
            <VaultShot name="create" alt="Create your vault: your email address and a master password" />
            <figcaption><strong>First screen:</strong> create your vault.</figcaption>
          </figure>
          <figure>
            <VaultShot name="claim" alt="Set your master password for an existing account with the one-time setup code" />
            <figcaption><strong>Already have an account?</strong> Set your master password; your items stay where they are.</figcaption>
          </figure>
        </div>
      </section>

      <section className="home-band page-width vault-section" id="vault" aria-labelledby="vault-title">
        <div className="section-intro">
          <div>
            <p className="eyebrow">For developers: from a terminal</p>
            <h2 id="vault-title">A vault your agents<br /><span className="spectrum-text">can use, not read.</span></h2>
          </div>
          <p>
            A private, Bitwarden-compatible vault you run yourself. Items stay encrypted in your browser or
            Bitwarden app; agents call your APIs through a local broker that never hands them a raw credential.
            One command installs both. <a href={vaultGuide} target="_blank" rel="noreferrer">Read the guide</a>.
          </p>
        </div>

        <ol className="vault-steps">
          <li>
            <span className="vault-step-num">01</span>
            <h3>Run one command</h3>
            <p>Starts the vault and broker as user services on loopback, sets up HTTPS, then prints the URL and a one-time setup code.</p>
            <CopyLine command={vaultCommand} label="Copy the acrylmicrovmts install command" />
            <pre className="vault-output"><code>{'acrylmicrovmts is ready.\nOpen: https://...\nSetup code: XXXX-XXXX-XXXX-XXXX-XXXX'}</code></pre>
          </li>
          <li>
            <span className="vault-step-num">02</span>
            <h3>Open the URL</h3>
            <p>Enter the setup code and choose a master password. A new vault says <strong>Create your vault</strong>; an existing account says <strong>Set your master password</strong>. It never leaves your browser.</p>
          </li>
          <li>
            <span className="vault-step-num">03</span>
            <h3>Add items and connect</h3>
            <p>Add secrets in the web client, point any Bitwarden app or the CLI at the same vault, or connect an agent with a scoped token. Every agent call and refusal is signed in Activity.</p>
            <ul className="vault-step-links">
              <li><a href={vaultBitwarden} target="_blank" rel="noreferrer">Use with Bitwarden <ArrowUpRight aria-hidden="true" /></a></li>
              <li><a href={vaultAgents} target="_blank" rel="noreferrer">Connect an agent <ArrowUpRight aria-hidden="true" /></a></li>
            </ul>
          </li>
        </ol>

        <figure className="vault-hero">
          <VaultShot name="items" alt="acrylmicrovmts web client: the Items page with encrypted login items, folders and copy buttons" eager />
          <figcaption>The vault in your browser: search, folders, copy buttons, and a Broker scope on items an agent may use. Desktop and phone, light and dark.</figcaption>
        </figure>

        <div className="vault-gallery">
          <figure>
            <VaultShot name="create" alt="Create your vault: one-time setup code, email address and master password" />
            <figcaption><strong>New vault:</strong> enter the setup code, your email and a master password.</figcaption>
          </figure>
          <figure>
            <VaultShot name="claim" alt="Set your master password for an existing account with the one-time setup code" />
            <figcaption><strong>Existing account:</strong> enter the same one-time code and a new master password. Your items stay where they are.</figcaption>
          </figure>
        </div>

        <ul className="mv-links vault-links">
          <li><a href={vaultGuide} target="_blank" rel="noreferrer">Vault guide: every click and screenshot <ArrowUpRight aria-hidden="true" /></a></li>
          <li><a href={vaultServer} target="_blank" rel="noreferrer">Server reference: files, certificates, limits <ArrowUpRight aria-hidden="true" /></a></li>
          <li><a href={`${repo}/blob/main/docs/operators/threat-model.md`} target="_blank" rel="noreferrer">Security model in plain words <ArrowUpRight aria-hidden="true" /></a></li>
          <li><a href={repo} target="_blank" rel="noreferrer">Source on GitHub <ArrowUpRight aria-hidden="true" /></a></li>
        </ul>
      </section>

      <section className="home-hero grid-surface" id="developers">
        <div className="page-width hero-content mvt-hero">
          <div>
            <p className="eyebrow">For developers · ACRYL microVMs · TypeScript</p>
            <h1>Secrets the server<br /><strong className="spectrum-text">cannot read.</strong></h1>
            <p className="hero-lede">
              The cryptography behind ACRYL microVMs and WebBoxes, written as a library you can read:
              OPAQUE login, derivation-trace keys, signed logs, an encrypted relay, capability links and a
              tamper-evident audit log. About 5,600 lines of TypeScript, 189 tests, no framework.
            </p>
            <div className="hero-cta">
              <a className="button secondary" href={repo} target="_blank" rel="noreferrer"><Github aria-hidden="true" /> GitHub</a>
              <a className="button secondary" href={docs} target="_blank" rel="noreferrer"><BookOpen aria-hidden="true" /> Docs</a>
              <a className="button secondary" href="#explainer" onClick={playExplainer}>Watch the 36s explainer</a>
              <span className="status-tag building">prototype</span>
            </div>
          </div>
          <figure className="hero-film mvt-film" id="explainer">
            <video
              id="explainer-video"
              controls
              src="/acrylmicrovmts/how-it-works.mp4"
              poster="/acrylmicrovmts/how-it-works.jpg"
              autoPlay muted loop playsInline preload="metadata"
              aria-label="How the ACRYL e2ee core works: a password becomes a key the server never sees; one workspace key is wrapped per device and derived into every other key; the relay verifies signatures and clocks without decrypting; a capability link keeps its key in the URL fragment; the server holds nothing but ciphertext"
            />
            <figcaption>The whole design in 36 seconds. Silent, looped, rendered from the repository.</figcaption>
          </figure>
        </div>
      </section>

      <section className="home-band page-width" aria-labelledby="mvt-demo">
        <div className="section-intro">
          <div><p className="eyebrow">Demo</p><h2 id="mvt-demo">The protocol,<br /><span className="spectrum-text">in one screen.</span></h2></div>
          <p>
            Everything on this screen runs in the browser: two accounts, three signed logs, an encrypted
            relay, a capability link and the server view. Real OPAQUE, real Argon2, real ciphertext.
          </p>
        </div>
        <figure className="mv-demo">
          <img
            src="/acrylmicrovmts/01-hero.png"
            width="1440" height="900" loading="lazy"
            alt="The protocol control room: OPAQUE login cards, a workspace chain, the member-devices proof, two synchronized clients, a capability link and a server view"
          />
          <figcaption>npm run demo:web · screenshots are captures of that page, not mockups</figcaption>
        </figure>
      </section>

      <section className="home-band page-width" aria-labelledby="mvt-ideas">
        <div className="section-intro">
          <div><p className="eyebrow">How it works</p><h2 id="mvt-ideas">Six ideas,<br /><span className="spectrum-text">each one checkable.</span></h2></div>
          <p>Every claim below is a property of the code, and each has a test that tries to break it.</p>
        </div>
        <div className="atoms-grid">
          {ideas.map((idea) => (
            <article className="atom-card" key={idea.title}>
              <div><idea.icon aria-hidden="true" /></div>
              <h3>{idea.title}</h3>
              <p>{idea.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="home-band page-width" aria-labelledby="mvt-server">
        <div className="section-intro">
          <div><p className="eyebrow">What the server holds</p><h2 id="mvt-server">Ciphertext, counters,<br /><span className="spectrum-text">public keys.</span></h2></div>
          <p>
            A stolen database yields no password verifier, no plaintext and no unwrapped key. The
            operator can still count rows and see sizes; the page is explicit about that.
          </p>
        </div>
        <div className="mvt-shots">
          <figure>
            <img src="/acrylmicrovmts/02-opaque-login.png" loading="lazy" alt="Two accounts after registration: exportKey, a 256-character registration record that is not a password hash, and per-request session credentials" />
            <figcaption>Registration: a record, not a password hash.</figcaption>
          </figure>
          <figure>
            <img src="/acrylmicrovmts/06-server-view.png" loading="lazy" alt="The server view: registration records, wrapped main device, snapshot and update ciphertext, a share-link bundle, and zero bytes of plaintext" />
            <figcaption>The operator view, with zero plaintext bytes.</figcaption>
          </figure>
        </div>
      </section>

      <section className="home-band page-width" aria-labelledby="mvt-steps">
        <div className="section-intro">
          <div><p className="eyebrow">Four steps</p><h2 id="mvt-steps">From a password<br /><span className="spectrum-text">to a shared link.</span></h2></div>
          <p>The demo runs exactly these four; the how-to guide has the code for each.</p>
        </div>
        <ol className="nouns-row mv-steps">
          {steps.map(([num, name, line]) => (
            <li key={name}><strong>{num} · {name}</strong><span>{line}</span></li>
          ))}
        </ol>
        <div className="mv-code-grid">
          <Code label="Run it" lines={[
            '$ git clone https://github.com/acryldev/acrylmicrovmts',
            '$ cd acrylmicrovmts && npm install',
            '$ npm test      # 189 tests',
            '$ npm run demo  # two people, one document, a rotation',
          ]} />
          <Code label="An account" lines={[
            "import { createAccount, loginAccount } from '@acrylmicrovmts/e2ee'",
            '',
            'const alice = await createAccount({',
            '  server, username, password, pinnedServerKey,',
            '})',
            '// alice.exportKey never left this process',
          ]} />
          <Code label="A document over WebSocket" lines={[
            "import { WsRelayPort } from '@acrylmicrovmts/e2ee/ws'",
            '',
            'const port = new WsRelayPort({ url, documentId, authorization })',
            'const client = new SyncClient({ relay: port, snapshotKey, signer })',
            'await client.load()',
            'await client.append("hello")',
          ]} />
        </div>
      </section>

      <section className="home-band page-width" aria-labelledby="mvt-broker">
        <div className="section-intro">
          <div><p className="eyebrow">Agent broker</p><h2 id="mvt-broker">A key an agent<br /><span className="spectrum-text">can use, not read.</span></h2></div>
          <p>
            The agent's environment holds a placeholder and a five-minute token. The broker injects the
            real credential on the one allowed host, strips it from the response even if the upstream
            echoes it back, and signs every decision it makes.
          </p>
        </div>
        <div className="mv-code-grid">
          <Code label="What the box holds" lines={[
            'ANTHROPIC_API_KEY=__anthropic_api_key__',
            'AGENT_VAULT_TOKEN=eyJ2IjoxLCJhZ2VudElkIjoi…',
            '# host-and-method rules live outside the box',
            '# egress: only the broker',
          ]} />
          <Code label="What the broker decides" lines={[
            'token       scoped to anthropic, expires in 5 min',
            'host        api.anthropic.com              ok',
            'method      POST /v1/messages              ok',
            'inject      x-api-key = sk-ant-…           done',
            'redact      echoed headers + body           done',
            'audit       secret.used  signed  chain ok',
          ]} />
          <Code label="What it refuses" lines={[
            'POST https://evil.example/collect   E902',
            'GET  /v1/messages                   E903',
            'POST /v1/organizations/keys         E903',
            'token scoped to another service     E904',
            'expired token                       E904',
          ]} />
        </div>
        <ul className="mv-links">
          <li><a href={`${repo}/blob/main/docs/operators/agent-broker.md`} target="_blank" rel="noreferrer">How the broker works, and its limits <ArrowUpRight aria-hidden="true" /></a></li>
          <li><a href={`${repo}/blob/main/examples/agent-broker.ts`} target="_blank" rel="noreferrer">Runnable demo <ArrowUpRight aria-hidden="true" /></a></li>
        </ul>
      </section>

      <section className="home-band page-width" aria-labelledby="mvt-screens">
        <div className="section-intro">
          <div><p className="eyebrow">Screens</p><h2 id="mvt-screens">Everything on screen<br /><span className="spectrum-text">is running.</span></h2></div>
          <p>Captured from the demo with Playwright: relay sync, capability links, signed logs, the server view.</p>
        </div>
        <div className="mvt-shots">
          {screens.map(([src, caption]) => (
            <figure key={src}>
              <img src={src} loading="lazy" alt={caption} />
              <figcaption>{caption}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="home-band page-width" aria-labelledby="mvt-docs">
        <div className="section-intro">
          <div><p className="eyebrow">Documentation</p><h2 id="mvt-docs">Written for<br /><span className="spectrum-text">the next implementer.</span></h2></div>
          <p>The protocol page is normative: two implementations must agree on every byte it describes.</p>
        </div>
        <div className="atoms-grid">
          {docLinks.map(([title, href, body]) => (
            <article className="atom-card" key={title}>
              <div><BookOpen aria-hidden="true" /></div>
              <h3><a href={href} target="_blank" rel="noreferrer">{title} <ArrowUpRight aria-hidden="true" /></a></h3>
              <p>{body}</p>
            </article>
          ))}
        </div>
        <ul className="mv-links">
          <li><a href={walkthrough} target="_blank" rel="noreferrer">Runnable examples <ArrowUpRight aria-hidden="true" /></a></li>
          <li><a href={`${repo}/blob/main/docs/operators/architecture.md`} target="_blank" rel="noreferrer">Architecture <ArrowUpRight aria-hidden="true" /></a></li>
          <li><a href={`${repo}/blob/main/docs/operators/key-hierarchy.md`} target="_blank" rel="noreferrer">Key hierarchy <ArrowUpRight aria-hidden="true" /></a></li>
          <li><a href={`${repo}/blob/main/docs/operators/testing.md`} target="_blank" rel="noreferrer">Testing and what is missing <ArrowUpRight aria-hidden="true" /></a></li>
        </ul>
      </section>

      <section className="home-band page-width" aria-labelledby="mvt-stands">
        <div className="section-intro">
          <div><p className="eyebrow">Where it stands</p><h2 id="mvt-stands">A prototype,<br /><span className="spectrum-text">and honest about it.</span></h2></div>
          <p>What exists, what does not, and what the gap means for anyone tempted to use it today.</p>
        </div>
        <ul className="mv-stands">
          {stands.map((stand) => (
            <li key={stand.title}>
              <span className={`status-tag ${stand.status}`}>{stand.status === 'shipped' ? 'now' : 'next'}</span>
              <strong>{stand.title}</strong>
              <span>{stand.body}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="final-cta grid-surface" aria-labelledby="mvt-cta">
        <p className="eyebrow">Open source</p>
        <h2 id="mvt-cta">MIT.<br /><span className="spectrum-text">Read it, run it, extend it.</span></h2>
        <p>
          The repository carries the licence, a NOTICE file with dependency licences and a provenance
          page that says what inspired the design and what was not copied.
        </p>
        <div>
          <a className="button" href={repo} target="_blank" rel="noreferrer"><Github aria-hidden="true" /> acryldev/acrylmicrovmts <ArrowUpRight aria-hidden="true" /></a>
          <a className="button secondary" href="#explainer" onClick={playExplainer}><Play aria-hidden="true" /> Watch the explainer</a>
        </div>
      </section>
    </>
  )
}
