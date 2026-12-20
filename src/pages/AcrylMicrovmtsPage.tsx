import type { MouseEvent } from 'react'
import {
  ArrowUpRight,
  BookOpen,
  FileCheck2,
  GitBranch,
  Github,
  KeyRound,
  Layers,
  Link2,
  Package,
  Play,
  ShieldCheck,
} from 'lucide-react'
import { CopyLine } from '../components/CopyLine'

const repo = 'https://github.com/acryldev/acrylmicrovmts'
const docs = `${repo}/tree/main/docs`
const npmPackage = 'https://www.npmjs.com/package/acrylmicrovmts'
const microvmsDoc = `${repo}/blob/main/docs/operators/microvms.md`
const architecture = `${repo}/blob/main/docs/operators/architecture.md`
const protocol = `${repo}/blob/main/docs/operators/protocol.md`
const threat = `${repo}/blob/main/docs/operators/threat-model.md`
const decisions = `${repo}/blob/main/docs/operators/decisions.md`
const walkthrough = `${repo}/tree/main/examples`
const installCommand = 'npm install acrylmicrovmts'

/** The explainer plays on this page, from its start: the button goes to the film instead of sending a file to download. */
function playExplainer(event: MouseEvent<HTMLAnchorElement>) {
  const film = document.getElementById('explainer-video') as HTMLVideoElement | null
  if (!film) return
  event.preventDefault()
  film.scrollIntoView({ behavior: 'smooth', block: 'center' })
  film.currentTime = 0
  void film.play().catch(() => undefined)
}

const verbs = [
  ['create', 'Make an environment from a container image, with the memory, disk, folders and ports you choose.'],
  ['start', 'Boot it. Each environment has its own kernel, isolated from your computer by the hypervisor.'],
  ['run', 'Run a command inside and get its output, exit code and errors back.'],
  ['snapshot', 'Save the whole disk under a name, then come back to it.'],
  ['restoreSnapshot', 'Go back to a saved state in a moment: a clean slate for every try.'],
  ['stop · destroy', 'Stop it to keep it, or destroy it and leave nothing behind.'],
] as const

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
  { status: 'shipped', title: 'The microVM API', body: 'Create, start, run, snapshot, restore, stop and destroy a secure environment, on top of the ACRYL microVM runtime.' },
  { status: 'shipped', title: 'A tested encryption core', body: 'A strict typecheck, a test suite that tries to break every claim, and a build that emits ESM plus declarations. The core entry has no Node-only imports.' },
  { status: 'shipped', title: 'A browser demo', body: 'The screenshots on this page come from a page that runs the whole protocol in one tab, including the server.' },
  { status: 'planned', title: 'An external review', body: 'No audit yet. The protocol is small enough to review in an afternoon, and that review is the next gate before tenants.' },
  { status: 'planned', title: 'Golden vectors', body: 'A file of input to bytes so a second implementation can be checked against docs/operators/protocol.md. Not written yet.' },
] as const

const docLinks = [
  ['MicroVMs and the keys', microvmsDoc, 'How secrets reach a workload but not the operator, snapshots and clones without a key service, and the audit trail.'],
  ['Architecture', architecture, 'The modules and how they fit together.'],
  ['Protocol', protocol, 'Normative: byte layouts, AAD, signature domains, clocks, error registry.'],
  ['Threat model', threat, 'Four trust tiers, and what each one is allowed to claim.'],
  ['Decisions', decisions, 'Thirteen ADRs, including where this deliberately differs from prior art.'],
] as const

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
            <p className="eyebrow">acrylmicrovmts · TypeScript <span className="status-tag building">prototype</span></p>
            <h1>Secure microVMs,<br /><strong className="spectrum-text">in TypeScript.</strong></h1>
            <p className="hero-lede">
              Create an isolated environment in a few lines, run commands inside it, take a snapshot, and destroy it.
              Every environment is a small virtual machine with its own kernel, started in a moment. The package also carries
              the encryption core the microVM projects share, written to be read.
            </p>
            <div className="mv-try hero-command">
              <CopyLine command={installCommand} label="Copy the install command" />
              <p>Needs Node 20 or newer. Then import it in your TypeScript project.</p>
            </div>
            <ul className="hero-links">
              <li><a href={repo} target="_blank" rel="noreferrer"><Github aria-hidden="true" /> GitHub</a></li>
              <li><a href={npmPackage} target="_blank" rel="noreferrer"><Package aria-hidden="true" /> npm</a></li>
              <li><a href={docs} target="_blank" rel="noreferrer"><BookOpen aria-hidden="true" /> Docs</a></li>
              <li><a href="#explainer" onClick={playExplainer}><Play aria-hidden="true" /> 36 second explainer</a></li>
            </ul>
            <p className="hero-sister">Looking for the secrets vault? See <a href="/acrylvault">acrylvault</a>.</p>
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

      <section className="home-band page-width" id="api" aria-labelledby="mvt-api">
        <div className="section-intro">
          <div><p className="eyebrow">The API</p><h2 id="mvt-api">Create, start, run,<br /><span className="spectrum-text">snapshot, destroy.</span></h2></div>
          <p>
            One call makes a secure environment from an ordinary container image. Then you start it, run commands in it, save a snapshot,
            and throw it away. Seven verbs, no server to run.
          </p>
        </div>
        <div className="mv-code-grid">
          <Code label="One environment" lines={[
            "import { createEnvironment } from 'acrylmicrovmts/microvms'",
            '',
            'const env = await createEnvironment({',
            "  image: 'alpine:latest',",
            '  memoryMib: 512,',
            '})',
            'try {',
            '  await env.start()',
            "  const result = await env.run('uname', ['-r'])",
            '  console.log(result.stdout.trim()) // guest kernel',
            "  await env.snapshot('clean')",
            '} finally {',
            '  await env.destroy()',
            '}',
          ]} />
          <Code label="Several, from one runtime" lines={[
            "import { MicrovmRuntime } from 'acrylmicrovmts/microvms'",
            '',
            'const runtime = new MicrovmRuntime({',
            "  homeDir: './microvms',",
            '})',
            'const env = await runtime.create({',
            "  image: 'python:slim',",
            "  name: 'scratch',",
            '})',
            'await env.start()',
            'const result = await env.run(',
            "  'python',",
            "  ['-c', \"print('hello from a box')\"],",
            ')',
            'await env.destroy()',
            'await runtime.shutdown()',
          ]} />
        </div>
        <ol className="nouns-row mv-steps">
          {verbs.map(([name, line]) => (
            <li key={name}><strong>{name}</strong><span>{line}</span></li>
          ))}
        </ol>
        <p className="mv-note">
          Options cover the image (or a root filesystem), CPUs, memory, host folders, published ports, network rules, the start command and
          environment variables. It runs on macOS with Apple Silicon and on Linux with KVM; Windows goes through WSL2 with KVM. The runtime
          underneath is <a href="/acrylmicrovm">ACRYL microVMs</a>. <a href={microvmsDoc} target="_blank" rel="noreferrer">How the keys and snapshots fit in <ArrowUpRight aria-hidden="true" /></a>
        </p>
      </section>

      <section className="home-band page-width" aria-labelledby="mvt-ideas">
        <div className="section-intro">
          <div><p className="eyebrow">The encryption core</p><h2 id="mvt-ideas">Keys, logins and logs,<br /><span className="spectrum-text">in plain words.</span></h2></div>
          <p>The package also carries the encryption the microVM projects share. Six ideas, each one a property of the code with a test that tries to break it.</p>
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
          <p>The browser demo in the pictures runs exactly these four.</p>
        </div>
        <ol className="nouns-row mv-steps">
          {steps.map(([num, name, line]) => (
            <li key={name}><strong>{num} · {name}</strong><span>{line}</span></li>
          ))}
        </ol>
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

      <section className="home-band page-width" aria-labelledby="mvt-built">
        <div className="section-intro">
          <div><p className="eyebrow">Built with acrylmicrovmts</p><h2 id="mvt-built">An app we made<br /><span className="spectrum-text">from it: acrylvault.</span></h2></div>
          <p>
            acrylvault is a password vault and key keeper for macOS, Windows and Linux. Its keys, its login and its audit log come from this
            library. It is the example to read if you want to see the pieces used in a real app.
          </p>
        </div>
        <div className="hero-cta">
          <a className="button" href="/acrylvault"><ArrowUpRight aria-hidden="true" /> See acrylvault</a>
        </div>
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

