import {
  ArrowUpRight,
  BookOpen,
  Bot,
  Box,
  Download,
  Github,
  KeyRound,
  Layers,
  Lock,
  Package,
  ShieldCheck,
  Tag,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { AgentPromptBox, AgentPromptButton } from '../components/AgentPrompt'
import { CopyLine } from '../components/CopyLine'
import { VaultDownload, VaultHeroDownload, VaultHeroNote } from '../components/VaultDownload'
import { useNpmPublished } from '../lib/vault-release-hook'

const repo = 'https://github.com/acryldev/acrylvault'
const npmPackage = 'https://www.npmjs.com/package/acrylvault'
const latestRelease = `${repo}/releases/latest`
const vaultGuide = `${repo}/blob/main/docs/README.md`
const vaultBitwarden = `${vaultGuide}#use-with-bitwarden-apps`
const vaultAgents = `${vaultGuide}#connect-an-agent`
const vaultServer = `${repo}/blob/main/docs/operators/vault-server.md`
const vaultCommand = 'npx acrylvault up'

const inside = [
  { icon: KeyRound, title: 'Your vault', body: 'Your logins, notes and keys, in folders, with copy buttons. Locked with one master password that only you know.' },
  { icon: Bot, title: 'Optional: a keeper for your AI agents', body: 'Off until you turn on "Let AI agents use selected keys" in Settings. Then an agent can use a key for one job without ever seeing it: the app (its "broker") adds the key to allowed requests only, and you decide what each agent may do.' },
  { icon: Lock, title: 'Locked before it is saved', body: 'Your master password never leaves your computer and is never stored. Items are encrypted here first, so a stolen file shows only scrambled data. (This is called zero-knowledge encryption.)' },
  { icon: Box, title: 'Sealed from other programs', body: 'Where your computer allows it (a Mac with an Apple chip, or Linux), the vault runs inside a tiny sealed computer (a "microVM"), so other programs cannot reach into it. Where it does not, the app says so plainly.' },
  { icon: ShieldCheck, title: 'Every use is written down', body: 'The Activity page lists each time an agent used a key and each time it was refused, signed so that nobody can change the list quietly.' },
  { icon: Layers, title: 'Nothing else to set up', body: 'No Node, no terminal, no ports, no certificates. It can start with your computer, lives in the menu bar or tray, and updates itself only when you say yes.' },
] as const


/**
 * The app's screens as they follow the theme and the screen: desktop and phone, light and dark. A phone capture that ends well above its bottom edge (a sign-in
 * form has empty page under the button) is shown cropped to its content: `phoneCrop` is the height, in the capture's own 390 px width, where its content ends.
 */
function VaultShot({ name, alt, eager = false, phoneCrop }: { readonly name: string; readonly alt: string; readonly eager?: boolean; readonly phoneCrop?: number }) {
  const base = `/acrylvault/media/${name}`
  const phone = phoneCrop === undefined ? undefined : { aspectRatio: `390 / ${phoneCrop}`, objectFit: 'cover' as const, objectPosition: 'top' }
  return (
    <span className="vault-shot">
      <img className="vault-desktop vault-light" src={`${base}-desktop-light.png`} alt={alt} loading={eager ? 'eager' : 'lazy'} />
      <img className="vault-desktop vault-dark" src={`${base}-desktop-dark.png`} alt="" aria-hidden="true" loading="lazy" />
      <img className="vault-phone vault-light" src={`${base}-phone-light.png`} alt={alt} loading={eager ? 'eager' : 'lazy'} style={phone} />
      <img className="vault-phone vault-dark" src={`${base}-phone-dark.png`} alt="" aria-hidden="true" loading="lazy" style={phone} />
    </span>
  )
}

/** One picture that is not drawn for phones (a window of the desktop app, a browser extension): the light one or the dark one, as the theme says. */
function ThemedShot({ name, alt }: { readonly name: string; readonly alt: string }) {
  return (
    <span className="vault-shot vault-themed">
      <img className="vault-light" src={`/acrylvault/media/${name}-light.png`} alt={alt} loading="lazy" />
      <img className="vault-dark" src={`/acrylvault/media/${name}-dark.png`} alt="" aria-hidden="true" loading="lazy" />
    </span>
  )
}

/** A short film with its poster: it loads only when played (a poster first), with controls, no sound to wait for. */
function Film({ name, caption, label }: { readonly name: string; readonly caption: string; readonly label: string }) {
  return (
    <figure className="vault-film vault-film-small">
      <video controls playsInline preload="none" src={`/acrylvault/media/${name}.mp4`} poster={`/acrylvault/media/${name}.jpg`} aria-label={label} />
      <figcaption>{caption}</figcaption>
    </figure>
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


export function AcrylvaultPage() {
  const npm = useNpmPublished()
  return (
    <>
      <section className="home-hero grid-surface">
        <div className="page-width hero-content mvt-hero">
          <div>
            <p className="eyebrow">acrylvault <span className="status-tag building">prototype</span></p>
            <h1>Your passwords and keys,<br /><strong className="spectrum-text">yours alone.</strong></h1>
            <p className="hero-lede">
              acrylvault is a password vault that lives on your own computer. Download it, open it, choose
              one password. Everything is locked before it is saved, so nobody else can read it. Not even us.
              AI agents are optional: off until you turn them on.
            </p>
            <div className="hero-cta">
              <VaultHeroDownload />
              <AgentPromptButton />
            </div>
            <VaultHeroNote />
            {npm ? (
              <div className="mv-try hero-command">
                <CopyLine command={vaultCommand} label="Copy the acrylvault install command" />
                <p>Needs Node 20 or newer. Prints your address and setup code.</p>
              </div>
            ) : (
              <div className="mv-try hero-command">
                <CopyLine command={vaultCommand} label="The one-line command is coming soon" disabled />
                <p>Coming soon: the one-line command arrives with the npm release.</p>
              </div>
            )}
            <ul className="hero-links">
              <li><a href={repo} target="_blank" rel="noreferrer"><Github aria-hidden="true" /> GitHub</a></li>
              <li>{npm ? <a href={npmPackage} target="_blank" rel="noreferrer"><Package aria-hidden="true" /> npm</a> : <span className="hero-soon"><Package aria-hidden="true" /> npm: coming soon</span>}</li>
              <li><Link to="/acrylvault/docs"><BookOpen aria-hidden="true" /> Docs</Link></li>
              <li><a href={latestRelease} target="_blank" rel="noreferrer"><Tag aria-hidden="true" /> Latest release</a></li>
            </ul>
          </div>
          <figure className="hero-film mvt-film">
            <VaultShot name="items" alt="acrylvault: the Items page of your vault, with encrypted login items, folders and copy buttons" eager />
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
            <Film name="install-film" caption="Install in 1, 2, 3: download, open and choose a password, add an item. 30 seconds, no sound, with captions." label="Install acrylvault in three steps: download the app, open it and choose a master password, add an item" />
          </article>

          <article className="way-card" id="agent">
            <h3>2. Let your AI agent do it</h3>
            <p>Copy this, paste it into Claude Code, DeepSeek or any agent that can run commands. It downloads and installs the app and opens it, so you can choose your password. It never asks for your password. Agent access is off until you turn on "Let AI agents use selected keys" in Settings.</p>
            <AgentPromptBox />
            <Film name="agent-film" caption="Let your AI agent set it up: copy the prompt, paste it in your agent, choose your password. 30 seconds, no sound, with captions." label="Let your AI agent set up acrylvault: copy the prompt, paste it into the agent, it installs and opens the app, you choose the password" />
            <p className="agent-links">The guide the prompt points to: <a href="/acrylvault/install.md">install.md</a> · <a href="/acrylvault/llms.txt">llms.txt</a></p>
          </article>

          <article className="way-card" id="source">
            <h3>3. Run one command, or build from source</h3>
            <p>For developers. Needs Node 20 or newer.</p>
            {npm ? (
              <Code label="Run it, no clone" lines={['$ npx acrylvault up']} />
            ) : (
              <p><strong>The one-line command comes with the first npm release.</strong> Until then, build it from source:</p>
            )}
            <Code label="Build it from source" lines={[
              '$ git clone https://github.com/acryldev/acrylvault',
              '$ cd acrylvault && npm install && npm run build',
              '$ node dist/cli.js up',
            ]} />
            <p>Both start the vault and the broker on your computer and print the address and a one-time setup code. <a href="#vault">The three steps with pictures</a>.</p>
          </article>
        </div>
      </section>

      <section className="home-band page-width" id="explainer" aria-labelledby="explainer-title">
        <div className="section-intro">
          <div>
            <p className="eyebrow">How it works</p>
            <h2 id="explainer-title">36 seconds, no sound:<br /><span className="spectrum-text">how your secrets stay yours.</span></h2>
          </div>
          <p>One master password locks everything on your computer. The vault keeps only a scrambled check of that password, and never a readable copy of your items.</p>
        </div>
        <figure className="vault-film">
          <video
            id="explainer-video"
            controls
            src="/acrylvault/media/how-it-works.mp4"
            poster="/acrylvault/media/how-it-works.jpg"
            autoPlay muted loop playsInline preload="metadata"
            aria-label="How acrylvault keeps your secrets: one master password, a scrambled check of it instead of the password, and no readable items stored; on a server install the Bitwarden apps work with it"
          />
          <figcaption>How acrylvault keeps your secrets. 36 seconds, no sound, with controls.</figcaption>
        </figure>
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
            acrylvault speaks the same language as Bitwarden. Use our app and web page, or point any Bitwarden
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
            <VaultShot name="create" phoneCrop={640} alt="Create your vault: your email address and a master password" />
            <figcaption><strong>First screen:</strong> create your vault.</figcaption>
          </figure>
          <figure>
            <VaultShot name="claim" phoneCrop={690} alt="Set your master password for an existing account with the one-time setup code" />
            <figcaption><strong>Already have an account?</strong> Set your master password; your items stay where they are.</figcaption>
          </figure>
        </div>
      </section>

      <section className="home-band page-width" id="screens" aria-labelledby="screens-title">
        <div className="section-intro">
          <div>
            <p className="eyebrow">The app</p>
            <h2 id="screens-title">Every screen,<br /><span className="spectrum-text">light and dark.</span></h2>
          </div>
          <p>Real captures with example items. The pictures follow your theme and your screen: on a phone you see the phone layout.</p>
        </div>
        <div className="vault-gallery">
          <figure>
            <VaultShot name="items" alt="Items: eight example items in folders, with search and copy buttons" />
            <figcaption><strong>Items.</strong> Your logins, notes and keys, in folders, with search and copy buttons.</figcaption>
          </figure>
          <figure>
            <VaultShot name="item" alt="The edit dialog of an item, with its folder and the choice of whether an agent may use it" />
            <figcaption><strong>One item.</strong> Choose its folder and whether an agent may use it.</figcaption>
          </figure>
          <figure>
            <VaultShot name="agents-off" alt="The Agents page with agent access off, the default" />
            <figcaption><strong>Agents, off.</strong> AI agent access is off until you turn it on in Settings.</figcaption>
          </figure>
          <figure>
            <VaultShot name="agents" alt="The Agents page with one connected agent, a pending request and the available scopes" />
            <figcaption><strong>Agents, on.</strong> One agent connected, a request waiting for your yes, and the keys it may use.</figcaption>
          </figure>
          <figure>
            <VaultShot name="activity" alt="The Activity page: three signed rows (a read, a refusal, an access request) and a verified banner" />
            <figcaption><strong>Activity.</strong> Every use and every refusal, signed, so nobody can change the list quietly.</figcaption>
          </figure>
          <figure>
            <VaultShot name="settings" alt="Settings with the switch for AI agents, microVM isolation, and backup and export" />
            <figcaption><strong>Settings.</strong> The agents switch, isolation, and a backup you can export.</figcaption>
          </figure>
        </div>
        <h3 className="vault-subhead">On your computer</h3>
        <div className="vault-gallery vault-gallery-3">
          <figure>
            <ThemedShot name="desktop-macos" alt="The acrylvault app window on macOS" />
            <figcaption><strong>macOS.</strong></figcaption>
          </figure>
          <figure>
            <ThemedShot name="desktop-windows" alt="The acrylvault app window on Windows" />
            <figcaption><strong>Windows.</strong></figcaption>
          </figure>
          <figure>
            <ThemedShot name="desktop-linux" alt="The acrylvault app window on Linux" />
            <figcaption><strong>Linux.</strong></figcaption>
          </figure>
        </div>
        <h3 className="vault-subhead">The menu in the menu bar and the tray</h3>
        <p className="vault-note">Open vault, Lock, Copy server URL for Bitwarden apps, Start at login, Check for Updates and Quit. The app lives here, so you do not need its window open.</p>
        <div className="vault-trays">
          <figure><img src="/acrylvault/media/desktop-macos-tray.png" alt="The acrylvault menu in the macOS menu bar" width="254" height="177" loading="lazy" /><figcaption><strong>macOS</strong> (menu bar)</figcaption></figure>
          <figure><img src="/acrylvault/media/desktop-linux-tray.png" alt="The acrylvault menu in the Linux system tray" width="281" height="172" loading="lazy" /><figcaption><strong>Linux</strong> (tray)</figcaption></figure>
        </div>
        <h3 className="vault-subhead">In the Bitwarden browser extension</h3>
        <div className="vault-gallery vault-gallery-3 vault-bw">
          <figure><img src="/acrylvault/media/bitwarden-1.png" alt="The Bitwarden extension asks for a self-hosted server address" loading="lazy" /><figcaption><strong>1.</strong> Choose self-hosted and paste the address from Settings.</figcaption></figure>
          <figure><img src="/acrylvault/media/bitwarden-2.png" alt="The Bitwarden extension signing in to acrylvault" loading="lazy" /><figcaption><strong>2.</strong> Sign in with your email and master password.</figcaption></figure>
          <figure><img src="/acrylvault/media/bitwarden-3.png" alt="The Bitwarden extension signed in, with the eight items synced" loading="lazy" /><figcaption><strong>3.</strong> Your items are there.</figcaption></figure>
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
            {npm ? <CopyLine command={vaultCommand} label="Copy the acrylvault install command" /> : <Code label="From source" lines={['$ node dist/cli.js up']} />}
            <pre className="vault-output"><code>{'acrylvault is ready.\nOpen: https://...\nSetup code: XXXX-XXXX-XXXX-XXXX-XXXX'}</code></pre>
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
          <VaultShot name="items" alt="acrylvault web client: the Items page with encrypted login items, folders and copy buttons" eager />
          <figcaption>The vault in your browser: search, folders, copy buttons, and a Broker scope on items an agent may use. Desktop and phone, light and dark.</figcaption>
        </figure>

        <div className="vault-gallery">
          <figure>
            <VaultShot name="create-server" phoneCrop={740} alt="Create your vault: one-time setup code, email address and master password" />
            <figcaption><strong>New vault:</strong> enter the setup code, your email and a master password.</figcaption>
          </figure>
          <figure>
            <VaultShot name="claim" phoneCrop={690} alt="Set your master password for an existing account with the one-time setup code" />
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

      <section className="home-band page-width" aria-labelledby="av-built">
        <div className="section-intro">
          <div><p className="eyebrow">Built on</p><h2 id="av-built">Open parts,<br /><span className="spectrum-text">named and credited.</span></h2></div>
          <p>
            acrylvault is built on <a href="/acrylmicrovmts">acrylmicrovmts</a>, our TypeScript library of secure environments and keys, and on
            OPAQUE (RFC 9807), the password protocol that keeps your master password off every server. The licences and credits are in the{' '}
            <a href={`${repo}/blob/main/NOTICE.md`} target="_blank" rel="noreferrer">attributions <ArrowUpRight aria-hidden="true" /></a>.
          </p>
        </div>
      </section>
    </>
  )
}
