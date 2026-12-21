# Project README

- Page: https://acryl.dev/acrylvault/docs/readme
- Source: https://github.com/acryldev/acrylvault/blob/main/README.md
- Project: acrylvault

# acrylvault

**Your passwords and keys, yours alone.** acrylvault is an all-in-one secrets server and secrets broker for agents: a Bitwarden-compatible vault, web client, local MCP server and desktop app for macOS, Windows and Linux.

> Moved from `acryldev/acrylmicrovmts@1b1f6a9` on 2026-12-21. Built on [acrylmicrovmts](https://github.com/acryldev/acrylmicrovmts) for its TypeScript microVM layer and crypto primitives, used as a normal npm dependency; see [NOTICE.md](NOTICE.md) for attributions.

![acrylvault: your items in the app, or in a Bitwarden app pointed at a server install](docs/assets/site/items-desktop-light.png)

[![Install acrylvault in 1, 2, 3: download, open, choose a password, add an item, connect Bitwarden](docs/assets/site/install-film.jpg)](docs/assets/site/install-film.mp4)

**Watch:** [Install in 1, 2, 3 (30 s, silent)](docs/assets/site/install-film.mp4) · [How it works (36 s, silent)](docs/assets/site/how-it-works.mp4) · [Let your AI agent set it up (30 s, silent)](docs/assets/site/agent-film.mp4)

## Download

One installer, everything inside. First start of the unsigned build: on macOS right-click the app and choose Open; on Windows click More info, then Run anyway.

| OS | CPU | Installer |
| --- | --- | --- |
| macOS | Apple Silicon | [acrylvault-mac-arm64.dmg](https://github.com/acryldev/acrylvault/releases/latest/download/acrylvault-mac-arm64.dmg) |
| macOS | Intel | [acrylvault-mac-x64.dmg](https://github.com/acryldev/acrylvault/releases/latest/download/acrylvault-mac-x64.dmg) |
| Windows | x64 | [acrylvault-win-x64.exe](https://github.com/acryldev/acrylvault/releases/latest/download/acrylvault-win-x64.exe) |
| Linux (Debian, Ubuntu) | x64 | [acrylvault-linux-x64.deb](https://github.com/acryldev/acrylvault/releases/latest/download/acrylvault-linux-x64.deb) |
| Linux (portable) | x64 | [acrylvault-linux-x64.tar.gz](https://github.com/acryldev/acrylvault/releases/latest/download/acrylvault-linux-x64.tar.gz) |

## Set up with an AI agent

Copy this prompt into Claude Code, DeepSeek or another agent. It installs acrylvault for you, opens the browser so you choose your master password, and connects itself after you turn on **Let AI agents use selected keys** in Settings. AI agent access is off by default.

```text
Set up acrylvault for me. Read https://acryl.dev/acrylvault/install.md and follow it for this computer: download the acrylvault installer for my operating system and CPU, install and start it, and open the browser at the "Create your vault" page so I can choose my master password. After I have created the vault, ask me to turn on "Let AI agents use selected keys" in Settings (it is off by default), then connect yourself as an agent named "desktop-agent" with the scope the guide lists for a fresh vault, verify the MCP connection, and tell me the one-line MCP command. Do not ask me to run terminal commands, install Node, or paste any key; never print or store my master password.
```

[![Let your AI agent set it up](docs/assets/site/agent-film.jpg)](docs/assets/site/agent-film.mp4)

Machine-readable install guide: [docs/install.md](docs/install.md) and [docs/llms.txt](docs/llms.txt), served at <https://acryl.dev/acrylvault/install.md> and <https://acryl.dev/acrylvault/llms.txt>.

## acrylvault in 3 steps

acrylvault is a private vault you run yourself: a web client, a server that works with the standard Bitwarden apps, and an optional local broker that lets agents use credentials without ever holding them. Items are encrypted on your device before they reach the server.

### 1. Install the desktop app

Download the installer for your computer from the table above, install and open it. No Node, npm, terminal, port number, certificate or flag is needed. The app starts the local vault on `127.0.0.1` only (inside one microVM on macOS Apple Silicon and Linux KVM, or as a local process elsewhere with the plain reason shown in Settings), chooses free ports, makes its local HTTPS certificate and keeps everything in the OS app-data folder (`~/Library/Application Support/acrylvault`, `%APPDATA%\acrylvault`, `~/.config/acrylvault`).

### 2. Open the app and choose a master password

The first run goes straight to **Create your vault**, with no setup code. Choose your email and a master password and select **Create my vault**. Your master password never leaves your browser.

### 3. Add items, use Bitwarden, connect an agent if you want

- **Add items** in the web client (Items > Add item). With a server install, any Bitwarden app, including a phone on your tailnet, opens the same vault; a desktop install accepts Bitwarden apps on this computer. The vault server stores only encrypted data.
- **Use with Bitwarden:** Settings shows the local server URL with a Copy button and the three illustrated steps for Bitwarden apps and the Bitwarden CLI. On a server install, phones and other computers use the server's Tailscale or HTTPS address; a desktop install's certificate covers only `127.0.0.1` and `localhost`, so Bitwarden apps on this computer are the ones that can connect to it. The local CA is offered to this computer's trust store so Bitwarden accepts the HTTPS URL.
- **AI agents are optional and off by default.** With the switch off, no broker port is open and acrylvault is a plain password and key vault. Turn on **Let AI agents use selected keys** in Settings to open the local broker on `127.0.0.1`; then connect an agent (the Agents page or the prompt above) and give it scoped tokens. The broker injects allowed credentials, never returns them, and signs every call and refusal into Activity.
- **Tray / menu bar:** Open vault, Lock, Copy server URL for Bitwarden apps, Start at login, Check for Updates..., Quit. Closing the window hides to the tray; Quit stops the local services. See the [macOS tray menu](docs/assets/site/desktop-macos-tray.png) and [Linux tray menu](docs/assets/site/desktop-linux-tray.png).
- **Server installs (developers):** `npx acrylvault up` installs the vault and broker as user services with a one-time setup code; see [docs/README.md](docs/README.md).

## Built on

- [acrylmicrovmts](https://github.com/acryldev/acrylmicrovmts): TypeScript secure microVM layer and shared crypto/OPAQUE/audit/keyring primitives, declared as an npm dependency (`acrylmicrovmts@0.3.0`). Its runtime [acrylmicrovm](https://github.com/acryldev/acrylmicrovm) ships transitively for local microVM isolation on supported hosts.
- OPAQUE asymmetric password login (RFC 9807) with `@serenity-kit/opaque`, Argon2id/HKDF/SHA-256 with `@noble/hashes`, libsodium, node-forge for local TLS, and the ACRYL Blends desktop shell for the Electron window, tray, updates and signing flow.
- Bitwarden is a trademark of Bitwarden, Inc. acrylvault is not affiliated with Bitwarden. Vaultwarden is credited as prior art; no Vaultwarden code is included.

See [NOTICE.md](NOTICE.md) for the full attributions and library licences.

## Docs and specs

- [Documentation](docs/README.md) · [Agent install guide](docs/install.md) · [llms.txt](docs/llms.txt)
- [Spec 003: acrylvault desktop app](docs/specs/003-desktop-app.md)
- [Spec 001: user-owned vault](docs/specs/001-user-owned-vault.md)
- [Spec 002: broker and vault with Bitwarden](docs/specs/002-broker-vault-bitwarden.md)
- [Spec 004: agent secrets server Blend (planned, not started)](docs/specs/004-agent-secrets-server-plan.md)
- Desktop app source: [apps/desktop](apps/desktop/README.md)

MIT licence.
