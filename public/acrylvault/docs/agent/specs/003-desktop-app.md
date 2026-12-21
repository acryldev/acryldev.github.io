# Spec 003: acrylvault desktop app (macOS, Windows, Linux)

- Page: https://acryl.dev/acrylvault/docs/specs/003-desktop-app
- Source: https://github.com/acryldev/acrylvault/blob/main/docs/specs/003-desktop-app.md
- Project: acrylvault

# Spec 003: acrylvault desktop app (macOS, Windows, Linux)

Date: 2026-12-20. Owner request: a person without a server downloads one installer, opens the app,
chooses a master password, and has a working acrylvault and broker on their own computer. The app
is built on the ACRYL Blends desktop frame and packed with `acrylblends pack`, not as a new shell.
Additions the same day: everything (vault, broker, zero-knowledge crypto and microVM isolation
where the host allows it) comes inside the one installer; no Node, npm, terminal, ports,
certificates or flags for the user; an AI agent can install and connect itself from one prompt
and a machine-readable install guide; the same prompt with a Copy button appears in the README,
docs, the site and the web client's Agents page.

## Moved from acrylvault@1b1f6a9 (2026-12-21)

Owner split: acrylvault is its own public repository (acryldev/acrylvault, npm acrylvault) for the all-in-one secrets server and secrets broker for agents: vault server, broker, web client, MCP, desktop app, install docs and prompt. acrylvault stays the TypeScript secure microVM project and is used here as a normal npm dependency (`acrylvault@0.2.4`) for shared crypto/OPAQUE/audit primitives. Git history before the split is in acryldev/acrylvault; this repository starts with the moved spec and code. Desktop releases come from acryldev/acrylvault v0.1.0 with installers named acrylvault-<os>-<arch>.<ext>; app, window, tray, web client and screens say acrylvault. AI agent access stays off by default. Old acrylvault v0.1.2 desktop release is superseded after acrylvault v0.1.0 is green; acrylblends/11-acrylvault is archived.

## Amendment 2026-12-21 (owner decision): one name, new home, AI off by default

- **Home and releases.** The desktop app source lives at `apps/desktop` in `acryldev/acrylvault`, built with `acrylblends pack` (frame `@acryldev/blends` 1.7.63) and released by `.github/workflows/desktop-release.yml` in that repository. GitHub Releases and installers come from `acryldev/acrylvault`; the next tag is `v0.1.2`. `acryldev/acrylvault` is archived read-only with a pointer to the new home after `v0.1.2` is green and the site downloads from it; its releases are kept unless the owner says otherwise.
- **One name: acrylvault.** App title, bundle name, installer filenames (`acrylvault-mac-arm64.dmg`, `acrylvault-mac-x64.dmg`, `acrylvault-win-x64.exe`, `acrylvault-linux-x64.deb`, `acrylvault-linux-x64.tar.gz`), tray, window, web client header, docs, README and agent prompt say `acrylvault`. "Vault" stays only as a plain description (for example "Create your vault", "your vault"). App-data folders are named `acrylvault` (`~/Library/Application Support/acrylvault`, `%APPDATA%\acrylvault`, `${XDG_CONFIG_HOME:-$HOME/.config}/acrylvault`).
- **AI agent access is off by default.** A fresh install opens no broker port: only the vault is started (in the microVM when supported, otherwise as a local process on 127.0.0.1), and `/local/agent` and the admin connect route refuse with a plain next step. Settings has one switch, **Let AI agents use selected keys**. Turning it on restarts the local services with the broker on 127.0.0.1 and the built-in `vault-status` scope; turning it off closes the broker port again. The agents page and the install guide say the switch must be on before pairing; the agent prompt asks the user to turn it on after creating the vault. With the switch off, the app is a plain password and key vault.
- **Download block and prompt.** The engine README and the app README carry the new download table and the canonical prompt; `docs/agent-setup-prompt.md`, `docs/install.md` and `docs/llms.txt` on `acrylvault` main are the single source the site reads/syncs. The site Download block reads `acryldev/acrylvault` latest release.
- **Spec 004 (planned, not started):** `docs/specs/004-agent-secrets-server-plan.md` records the future Blend "agent secrets server" idea.

## Where the app lives, and which rule decided it

The app is a new public Blend repository under the `acrylblends` organization:
**`acryldev/acrylvault`** (category 11, Cybersecurity, from the ACRYL Blends category
list). `acrylvault` stays the engine package: vault server, broker, browser client, MCP server
and the install/CLI commands. The desktop repository contains the Blend app, its desktop shell
copy, the product icons and release workflow, the installer/guest build scripts, and the
agent-install proof records.

Rules that decided this:

- A Blend's own public repository releases its products with `acrylblends pack` and
  `acrylblends release-workflow`; the packer records the folder's GitHub origin as the updater
  source and the workflow builds the per-OS installers from that repository
  (`@acryldev/blends` 1.7.12 and 1.7.36, `framework/docs/releasing.md`).
- The repository rule in ACRYL's `CLAUDE.md`: installable apps (Control Center, ADE, SDE) are
  built in their own repositories with `acrylblends pack`; `/framework` does not host app
  products.
- Blend repositories are public by default (`acrylblends` organization rule). The app has no
  server-side secrets; its vault data lives only on the user's computer.
- Clean Architecture's dependency rule: the product (app, shell extensions, release wiring)
  depends on the engine package (`acrylvault`); the engine does not depend on the app
  repository. The frame does not require the app to live inside `acrylvault`.

The engine gets the small additions the desktop product needs (local first-run mode without a
setup code, the local pairing endpoint, a built-in no-secret `vault-status` scope, the canonical
agent prompt source, and the desktop install guide). Those land in `acrylvault` and are
released as a new package version before the app's installers can be built from the registry;
that release is gated by the owner (see Release gates).

## What the person gets

- One installer per OS: macOS DMG (Apple Silicon and Intel), Windows x64 NSIS installer, Linux
  x64 `.deb` plus portable `.tar.gz` and PKGBUILD (built by the existing `acrylblends` release
  workflow and `acrylblends pack`). The installer carries Electron with its Node runtime, the
  `acrylvault` vault server, broker, browser client and MCP server, and, where microVM
  isolation is available, the `acrylmicrovm` runtime and a guest image. The user never needs
  Node, npm, a terminal, a port number, a certificate file or a flag.
- Opening the app goes straight to **Create your vault** in our web client (slice 3), with no
  setup code because the vault is local to this computer. Creating the account is the same
  zero-knowledge browser flow: Argon2id/PBKDF2, EncStrings, OPAQUE, and the broker key envelope.
- The app runs the vault server and broker on `127.0.0.1` only (or in a loopback-published
  microVM, below), starts them as its own child processes with no systemd, and opens the web
  client in its one window. It chooses free ports, generates its own local TLS material, and
  writes everything under the OS app-data folder:
  - macOS: `~/Library/Application Support/acrylvault`
  - Windows: `%APPDATA%\acrylvault`
  - Linux: `$XDG_CONFIG_HOME/acrylvault` (default `~/.config/acrylvault`)

  Vault data, broker state, TLS, logs, the tray/login preference and the local pairing token
  live there with 0700 directories and 0600 files. Nothing is written to `~/.acryl`.
- A tray / menu-bar icon has: **Open vault**, **Lock**, **Copy server URL for Bitwarden apps**,
  **Start at login** (checked toggle), **Check for Updates...**, **Quit**. Closing the window hides
  the app to the tray and keeps the vault and broker running; Quit stops both child processes (or
  the microVM) and exits. Lock clears the window's keys and tokens, reloads the sign-in screen and
  hides the window; the local broker keeps serving connected agents until Quit. Open vault shows
  and focuses the window.
- **Start at login** is off by default, remembered, and uses the OS login item on macOS and
  Windows; on Linux the shell writes or removes `~/.config/autostart/acrylvault.desktop`. When
  enabled, the app starts hidden to the tray.
- **Auto-update** uses the Blends desktop shell's updater and the repository's GitHub Latest
  release: a quiet check shortly after start and Check for Updates... in the tray/menu; it asks
  before downloading and before restarting, verifies the installer SHA-256 GitHub publishes, and
  never touches vault or broker data. macOS replaces the bundle after quit, Windows runs the NSIS
  installer, Linux downloads the `.deb` and shows the one install step.
- Three plain, consistent screens from the existing web client plus desktop-only additions:
  "Create your vault" (first run), the normal Items/Agents/Activity/Settings screens, and a
  desktop status line in Settings: "MicroVM isolation: on" or "off with the plain reason and next
  step". Every error message names the next action in plain words.

## Desktop shell, reused and extended

The app is a Blend (Cordis app with `blend.yaml`, `@acryldev/instance`, the vault web UI in the
window) using the **Blends desktop shell**. The shell's Electron code, launcher, single-instance
lock, locked-down window (context isolation, no Node in the page, sandbox, web security,
navigation on the local origin only), startup/shutdown logging, update check/download/install
and product marker come from `plugins/desktop-shell` at the release's published version, carried
as the app's own `plugins/desktop-shell` copy (the framework's supported way for an app to own and
edit its shell; this is what the shell copy lookup in the packer is for). It is not a new
Electron shell.

The app's shell extension adds only the desktop-product responsibilities:

- **Service supervisor:** starts and stops the vault server and broker (or the microVM that runs
  them), waits for health, restarts a crashed service with bounded backoff, logs to the app-data
  logs folder, and writes `connection.json` (0600) with `vaultUrl`, `brokerUrl` and
  `pairingToken` for the installing agent.
- **Tray/menu-bar** and **Start at login** as listed above.
- **Local TLS trust:** first start generates a persistent local CA and a leaf certificate for
  `127.0.0.1` and `localhost` in the app-data `tls/` folder. The app window trusts it for its own
  origin. For Bitwarden desktop and the Bitwarden CLI on the same machine, the app offers the
  same trust with one plain button or automatically on first "Use with Bitwarden":
  - macOS: adds the CA to the user's login keychain as a trusted root (the OS may show its normal
    password prompt once).
  - Windows: adds the CA to the current-user Root store (Windows may show its security warning
    once).
  - Linux: adds the CA to the user's NSS database (`~/.pki/nssdb`) with `certutil` when present;
    if the tool or store is unavailable, the panel says in plain words how to enable Bitwarden
    trust or where the CA file is for `NODE_EXTRA_CA_CERTS`.

  The app never asks the user to create, inspect or install a certificate by hand. A denied OS
  trust prompt becomes a plain message with a Retry button.
- **Window opens the vault client directly**, not the Blends frame's IDE panels. The Blends frame
  remains the build/update/pack mechanism; the product window is our web client. The app's local
  service runs from the installed bundle and the window never navigates away from the local
  origin.
- **Packaging:** `acrylblends pack --from . --product "acrylvault"` on each OS (and the standard
  `.github/workflows/release.yml` from `acrylblends release-workflow`) builds the installers.
  Signing follows what the existing Blends packer does: the macOS bundle is ad-hoc signed and
  sealed (first start is right-click > Open until a Developer ID certificate is available), the
  Windows NSIS installer is unsigned until this repository is configured for the free SignPath
  Foundation signing the Control Center workflow uses, and Linux packages need no signature.
  No paid certificate is purchased. The release notes and download block tell the user the one
  first-start click on unsigned platforms.

## Local first-run mode and pairing (engine additions)

- The vault server gains a desktop/local first-run mode (`serve --local-first-run`): on a vault
  with no setup file and zero accounts it answers `/api/setup` with `state: create`,
  `requiresSetupCode: false`, and `/api/setup/create` stays open until the first account exists.
  After that account exists, registration closes and the normal sign-in screen appears. No
  setup code or setup file is written.
- While in local mode the server exposes two routes on its loopback origin, compiled only for
  local mode:
  - `GET /local/status`: requires `x-acryl-pairing` matching the 0600 `pairingToken` from
    `connection.json`; returns `{vaultCreated, vaultUrl, brokerUrl, isolation}` where
    `isolation` is `"microvm"` or `"process"` plus a plain reason when the fallback is active.
  - `POST /local/agent`: same pairing header; body `{agentId, services?, reason?}`. If no vault
    account exists it answers 409 with the plain next step ("ask the user to create the vault in
    the browser"). Otherwise it creates or rotates a scoped agent through the same
    `connectAgent` path as the admin API and returns `{agent, token, oneLine}`. Services must
    exist in the broker policy; a fresh desktop install ships with the built-in `vault-status`
    scope so an agent can connect immediately: loopback only, `GET` on the local vault's
    `/api/alive`, no credential injected (the broker's service rule gains an optional
    no-secret mode for this rule only). Real API credentials are added by the owner's broker
    policy later, as on a server install.
- A fresh desktop install's default policy has `vault-status`, the vault URL and broker URL are
  chosen by the app, and `connection.json` is readable only by the OS user. Other local users
  cannot read the pairing token or reach the loopback services.

## MicroVM isolation (acrylmicrovm) per OS

Goal: on hosts where ACRYL microVMs can run, the vault server and broker run inside one local
microVM box, not as ordinary host processes. The box's guest image contains Node and the
`acrylvault` server/broker; the app-data vault and broker directories are mounted
read-write at `/data`; the box is stopped on Quit and restarted on the next start; only the two
services are published on host `127.0.0.1` ports (vault HTTPS and broker), so the web window,
Bitwarden apps, Bitwarden CLI, local agents and the MCP server use the same loopback URLs.
Broker outbound networking is enabled so allowed upstream calls work; the vault data remains
end-to-end encrypted with keys only in the browser and broker envelope. The app bundles the
platform `acrylmicrovm` runtime and a guest rootfs built at pack time from a pinned Node Linux
image plus the `acrylvault` build; the packer's existing predesktop step builds it for the
target CPU. No extra download is needed by the user.

What each OS gets, and the exact reason where the microVM cannot be shipped:

| OS / CPU | MicroVM isolation | Exact reason / fallback |
|---|---|---|
| macOS arm64 (Apple Silicon, macOS 12+) | Yes, default when the app starts | Uses `acrylmicrovm` on Hypervisor.framework, which needs no admin rights. |
| Linux x86_64 / arm64 | Yes, default when `/dev/kvm` is readable and unprivileged user namespaces are allowed | Uses `acrylmicrovm` on KVM. If `/dev/kvm` is missing or not accessible, or the host blocks the sandbox's user namespaces, the app runs the same vault and broker as ordinary local child processes on 127.0.0.1 and Settings says the plain reason and next step (for example: "Add your user to the kvm group, then sign out and back in"). |
| Windows x64 (native) | No | `acrylmicrovm` has no native Windows hypervisor backend: it runs on KVM on Linux and Hypervisor.framework on macOS; Windows is supported only inside WSL2 with nested KVM. This is a double-click Windows app, so it cannot assume or silently set up WSL2. The Windows installer therefore runs the vault and broker as ordinary local child processes of the app on 127.0.0.1, with the same zero-knowledge crypto, 0600 app-data files and loopback-only binding, and Settings says "MicroVM isolation is off on Windows because ACRYL microVMs need Linux or macOS. Your vault still works the same way." |
| macOS x64 (Intel) | No | `acrylmicrovm` supports Apple Silicon only (Hypervisor.framework through libkrun); Intel Macs are not supported. The x64 DMG runs the same local child-process fallback as Windows and says that reason in Settings. |

The fallback is always the same engine binaries and the same web client, so a user moving
between machines sees the same vault. The microVM status and reason are shown in plain words in
Settings and returned by `/local/status`; errors such as a missing `/dev/kvm` never leave the app
silent or crash it.

## Agent-installable setup

One prompt text, one source file, exact copies everywhere: `docs/agent-setup-prompt.md` in
`acrylvault` is canonical. A check script compares the text in the top of `README.md`, at the
top of `docs/README.md`, in the web client's Agents page ("Let an agent set this up" with a Copy
button), in the desktop repository's README top, and in the acryl.dev/acrylvault page's top
Download/prompt block next to the Download block; the web client imports the canonical file at
build time. The same check runs in the repo's gate.

The prompt (canonical text; no owner secrets or passwords in it):

> Set up acrylvault for me. Read https://acryl.dev/acrylvault/install.md and follow it for
> this computer: download the acrylvault installer for my operating system and CPU, install and
> start it, and open the browser at the "Create your vault" page so I can choose my master
> password. After I have created the vault, connect yourself as an agent named "desktop-agent"
> with the scope the guide lists for a fresh vault, verify the MCP connection, and tell me the
> one-line MCP command. Do not ask me to run terminal commands, install Node, or paste any key;
> never print or store my master password.

Machine-readable install guides live at `https://acryl.dev/acrylvault/install.md` and
`https://acryl.dev/acrylvault/llms.txt` (source files in the repository and synced to the
site). `install.md` is written for an agent: detect OS / arch, download the right release asset
from `https://github.com/acryldev/acrylvault/releases/latest/download/...`, install and
launch silently per OS (hdiutil/ditto on macOS, NSIS `/S` on Windows, `dpkg -i` or the portable
tarball on Linux), open the vault URL in the user's browser, wait for `connection.json` and the
user to finish creating the vault, call `POST /local/agent` with the pairing token to create
`desktop-agent` scoped to `vault-status`, verify `list_services` and `call_service` through the
MCP line, and print the one-line command. Every failure path names the next action. `llms.txt`
is the short index of the same guide and the release URLs. The prompt is also the first thing an
agent needs, so `/install.md` starts with the same prompt and one line saying which file to read
next.

The local pairing endpoint is the only non-vault route added on loopback; it requires the 0600
pairing token, refuses non-loopback hosts, and is unavailable in server installs. A fresh agent
session with nothing installed (Claude Code or DeepSeek) receives only the prompt in a throwaway
user/host; its run is recorded (screenshots or a short video) for the docs and must end with the
app installed, the user's master password created in the browser, `desktop-agent` connected and
a working MCP call.

## Proof, docs and release gates

- **Installers:** build with `acrylblends pack --from . --product "acrylvault"` on each OS /
  CPU (macOS arm64 on AION, Windows x64 on mbpi9win, Linux x64 on z370n; the release workflow
  also builds macOS x64 and Linux packages). Record exact asset names, sizes and hashes.
- **Walk on each OS:** install from the built installer on a clean throwaway user/home (AION Mac
  test host, never the owner's Mac or real home; mbpi9win Windows; z370n Linux desktop session
  via NanoKVM or a throwaway user), open the app, create the vault with a master password in the
  browser with no setup code, add an item, run Bitwarden CLI sync against the local URL, verify
  the tray/menu items (Open vault, Lock, Copy server URL, Starts at login, Quit), quit and reopen
  and confirm the data is still there, check microVM status (on/off with reason) per OS, then
  uninstall and verify the app, services/ports and (with the documented cleanup) app-data are
  gone. Capture real screenshots of each OS in light and dark where the OS supports it.
- **Agent install proof:** give the prompt to a fresh agent session on a throwaway user/host
  with nothing installed; record the run (screenshots or short video) and verify the vault exists,
  the user created the password, `desktop-agent` is connected and the MCP call succeeds. Save the
  record under `docs/assets/desktop/agent-install/`.
- **Docs:** README top section in both repos, `docs/README.md`, `https://acryl.dev/acrylvault`
  top block (Download + prompt with Copy button), short desktop user guide with screenshots of
  all three OS and install/agent docs; `install.md` and `llms.txt` are served by the site. The
  Download block lists the three OS installers from the latest GitHub release and says the
  first-start click plainly.
- **Release gates:** report the spec link first; build and prove; report again before publishing
  any release (the `acrylvault` npm version the app depends on, and the app's GitHub Latest
  release with installers and site/README download shifts). Nothing is published until the owner
  approves. Live z370n slice 3 services and 32 items are not touched by this slice.

## Not in this slice

- Broader hand-written service rules in the desktop UI beyond the built-in `vault-status` scope;
  a user who needs other agent endpoints still supplies a broker policy (documented as the next
  step).
- Windows native microVM isolation and Intel macOS microVM isolation; the fallback is explicit.
- Developer ID notarization for macOS and SignPath signing for Windows (the repository prepares
  the release workflow so free signing can be added after approval without changing the app).
- Mobile apps, organizations/collections, or an in-app web vault.
