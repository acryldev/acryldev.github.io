# acrylvault documentation

All 22 pages of the acrylvault documentation as one plain markdown document, in reading order.
Read online: https://acryl.dev/acrylvault/docs
This document: https://acryl.dev/acrylvault/docs/agent
Source: https://github.com/acryldev/acrylvault
One page at a time: https://acryl.dev/acrylvault/docs/agent/<page>  (the same address with .md also works)

## Pages

- acrylvault (docs/README.md): https://acryl.dev/acrylvault/docs/agent/index.md
- Project README (README.md): https://acryl.dev/acrylvault/docs/agent/readme.md
- acrylvault agent install guide (docs/install.md): https://acryl.dev/acrylvault/docs/agent/install.md
- Agent setup prompt (docs/agent-setup-prompt.md): https://acryl.dev/acrylvault/docs/agent/agent-setup-prompt.md
- acrylvault v0.1.10 desktop proof record (docs/assets/desktop/PROOFS.md): https://acryl.dev/acrylvault/docs/agent/assets/desktop/PROOFS.md
- acrylvault user guide (full screenshot gallery) (docs/operators/user-guide.md): https://acryl.dev/acrylvault/docs/agent/operators/user-guide.md
- Agent how-to: calling Coolify through the credential broker (docs/operators/agent-broker-how-to.md): https://acryl.dev/acrylvault/docs/agent/operators/agent-broker-how-to.md
- Agent secrets broker (docs/operators/agent-broker.md): https://acryl.dev/acrylvault/docs/agent/operators/agent-broker.md
- Architecture (docs/operators/architecture.md): https://acryl.dev/acrylvault/docs/agent/operators/architecture.md
- Decisions (docs/operators/decisions.md): https://acryl.dev/acrylvault/docs/agent/operators/decisions.md
- How to use it (docs/operators/how-to-use.md): https://acryl.dev/acrylvault/docs/agent/operators/how-to-use.md
- Key hierarchy (docs/operators/key-hierarchy.md): https://acryl.dev/acrylvault/docs/agent/operators/key-hierarchy.md
- MicroVMs: how the core plugs into a box (docs/operators/microvms.md): https://acryl.dev/acrylvault/docs/agent/operators/microvms.md
- Protocol (docs/operators/protocol.md): https://acryl.dev/acrylvault/docs/agent/operators/protocol.md
- Provenance (docs/operators/provenance.md): https://acryl.dev/acrylvault/docs/agent/operators/provenance.md
- Testing (docs/operators/testing.md): https://acryl.dev/acrylvault/docs/agent/operators/testing.md
- Threat model (docs/operators/threat-model.md): https://acryl.dev/acrylvault/docs/agent/operators/threat-model.md
- Vault server (spec 001, phases P1 and P2) (docs/operators/vault-server.md): https://acryl.dev/acrylvault/docs/agent/operators/vault-server.md
- Spec 001: The user-owned vault (docs/specs/001-user-owned-vault.md): https://acryl.dev/acrylvault/docs/agent/specs/001-user-owned-vault.md
- Spec 002: Bitwarden-compatible vault and agent credential broker (docs/specs/002-broker-vault-bitwarden.md): https://acryl.dev/acrylvault/docs/agent/specs/002-broker-vault-bitwarden.md
- Spec 003: acrylvault desktop app (macOS, Windows, Linux) (docs/specs/003-desktop-app.md): https://acryl.dev/acrylvault/docs/agent/specs/003-desktop-app.md
- Spec 004 (planned, not started): agent secrets server Blend (docs/specs/004-agent-secrets-server-plan.md): https://acryl.dev/acrylvault/docs/agent/specs/004-agent-secrets-server-plan.md

---

# acrylvault

- Page: https://acryl.dev/acrylvault/docs
- Source: https://github.com/acryldev/acrylvault/blob/main/docs/README.md
- Project: acrylvault

# acrylvault

acrylvault is a small secrets vault you run yourself, with a web client, a Bitwarden-compatible server, and a local broker that lets agents use credentials without ever holding them.

You can add items in our web client or in any standard Bitwarden app (browser extension, desktop app, phone app, CLI). The vault server stores only encrypted data. Your master password never leaves your browser or Bitwarden app.

> **Prototype, no external audit yet.** Use it for test entries, or keep a backup you control. The [security model](#security-model-in-plain-words) below says what the server can and cannot see, plainly.

## Set up with an AI agent

Copy this prompt into Claude Code, DeepSeek or another agent. It installs acrylvault for you, opens the browser so you choose your master password, and connects itself after you turn on "Let AI agents use selected keys" in Settings. AI agent access is off by default: with it off, no broker port is open.

```text
Set up acrylvault for me. Read https://acryl.dev/acrylvault/install.md and follow it for this computer: download the acrylvault installer for my operating system and CPU, install and start it, and open the browser at the "Create your vault" page so I can choose my master password. After I have created the vault, ask me to turn on "Let AI agents use selected keys" in Settings (it is off by default), then connect yourself as an agent named "desktop-agent" with the scope the guide lists for a fresh vault, verify the MCP connection, and tell me the one-line MCP command. Do not ask me to run terminal commands, install Node, or paste any key; never print or store my master password.
```

## Contents

- [Quick start](#quick-start)
- [Use with Bitwarden apps](#use-with-bitwarden-apps)
- [Connect an agent](#connect-an-agent)
- [Activity and revoking](#activity-and-revoking)
- [Backup and restore](#backup-and-restore)
- [Change password](#change-password)
- [Uninstall](#uninstall)
- [Troubleshooting](#troubleshooting)
- [Security model in plain words](#security-model-in-plain-words)
- [All screenshots and operator docs](#all-screenshots-and-operator-docs)

## Quick start

You need:

- Node.js 20 or newer, and `npm` / `npx`.
- Linux with a systemd user session, or macOS with launchd.
- `openssl` (used to make a local HTTPS certificate when Tailscale is not available).
- Optional: [Tailscale](https://tailscale.com/) signed in on this machine. When it is available, the installer uses a trusted Tailscale HTTPS address that also works from your phone or other devices on your tailnet.

### 1. Install

Run this in a terminal:

```sh
npx acrylvault up
```

The command:

- copies the app and its runtime under `~/.local/share/acrylvault` (override with `--home DIR`);
- creates the vault and broker state there;
- picks the loopback ports `18443` (vault) and `14322` (broker), or free ports if those are busy, and opens them on `127.0.0.1` only;
- sets up HTTPS. With Tailscale available it gets a certificate and prints a `https://<machine>.<tailnet>.ts.net:8443` URL with no browser warning. Otherwise it makes a local certificate and prints `https://127.0.0.1:<port>`; see [certificate warnings](#certificate-warnings);
- installs and starts two user services, one for the vault and one for the broker;
- prints the URL and a one-time setup code:

```text
acrylvault is ready.
Open: https://127.0.0.1:18443
Setup code: XXXX-XXXX-XXXX-XXXX-XXXX
Enter the one-time setup code on the page to create your vault. It works once and expires in 30 minutes.
```

Keep that terminal output until you finish step 2. The setup code is shown once, works once, and expires after 30 minutes. If it expires, see [Setup code expired](#setup-code-expired).

### 2. Open the URL and choose a master password

Open the printed URL in a browser.

- On a new vault you see **Create your vault**. Enter the one-time setup code, your email address, and a master password (at least 8 characters; a longer passphrase is better), then select **Create my vault**.
- If the vault already has an account (for example, you are moving an existing vault to the new web client), you see **Set your master password** instead. Enter the one-time setup code and a new master password, then select **Save password and open vault**. Your existing items and connected agents stay where they are.

Your master password unlocks your vault only on your device. It is never sent to the server. The web client encrypts every item in your browser before saving it.

| New vault: Create your vault | Existing account: Set your master password |
|---|---|
| ![Create your vault, desktop light](assets/vault/create-form-light.png) | ![Set your master password, desktop light](assets/vault/claim-form-light.png) |

Phone and dark versions of every screen are in the [screenshot gallery](operators/user-guide.md#screenshots-every-screen-in-both-layouts-and-themes).

After setup, later visits show **Welcome back**. Enter your email and master password, or select **Unlock vault**.

### 3. Add items, connect Bitwarden, connect an agent

- **Add items:** select **Add item**, give it a name and the secret in **Password**, and select **Save item**. Select any item to edit it, or use the copy buttons to copy a username or password without showing it.
- **Use with Bitwarden:** open **Settings**, copy the server URL under **Use with Bitwarden**, and point a Bitwarden app or the CLI at it. See [Use with Bitwarden apps](#use-with-bitwarden-apps).
- **Connect an agent:** open **Agents** and select **Connect an agent**. Pick the scopes the agent may use, then copy its one-line MCP command. See [Connect an agent](#connect-an-agent).

![Items, desktop light](assets/vault/items-desktop-light.png)

![Agents, desktop light](assets/vault/agents-main-light.png)

![Settings with Use with Bitwarden, desktop light](assets/vault/settings-bitwarden-light.png)

### Install options

| Option | What it does |
|---|---|
| `npx acrylvault up --home DIR` | Keep all state, configuration, certificates and the app under `DIR` instead of `~/.local/share/acrylvault`. Use `--home DIR` again for later `up` and `uninstall` commands. |
| `npx acrylvault up --instance NAME` | Put the two user services under a name of their own (`acrylvault-NAME-vault` and `acrylvault-NAME-broker`). Useful for more than one install on the same machine. Lowercase letters, digits and hyphens only, up to 40 characters. |
| `npx acrylvault up --policy FILE` | Copy a broker policy file on a fresh install. A policy lists the services agents may call. Without one, the Agents page has no scopes to offer. See [Connect an agent](#connect-an-agent). |
| `npx acrylvault up --vault-port N --broker-port M` | Use exact free loopback ports instead of the defaults or automatic choice. |
| `npx acrylvault up --no-tailscale` | Skip Tailscale detection and always use a local HTTPS certificate. |
| `npx acrylvault up --tls-cert FILE --tls-key FILE` | Use your own certificate and key; add `--public-url URL` to print the address your proxy serves. See [operators/vault-server.md](operators/vault-server.md). |

The default install is reachable only from this machine at `127.0.0.1`. Use the Tailscale URL when you want to reach it from a phone or another computer on your tailnet.

## Use with Bitwarden apps

Our web client and the standard Bitwarden apps open the same encrypted items. Add an item in Bitwarden and it appears here after **Refresh** (or on the next visit); edit it here and Bitwarden sees the change on its next sync.

First copy the server URL: open **Settings** in the web client, find **Use with Bitwarden**, and select **Copy URL** next to **Server URL**. It is the same URL you opened the web client at.

![Settings: Use with Bitwarden with the server URL and Copy URL button](assets/vault/settings-bitwarden-light.png)

The first step in every Bitwarden app is the same: on the sign-in screen, open **Logging in on** and choose **Self-hosted**. Then paste the server URL into **Server URL** and select **Save**.

### Browser extension (Chrome, Edge, Firefox, Safari)

1. Open the Bitwarden extension.
2. On the sign-in screen, open **Logging in on** and choose **Self-hosted**.
3. Paste the copied URL into **Server URL** and select **Save**.
4. Enter your vault email and master password and select **Log in**.
5. Select **Sync now** if your items do not appear straight away.

### Desktop app (Windows, macOS, Linux)

1. Open the Bitwarden desktop app.
2. On the sign-in screen, open **Logging in on** and choose **Self-hosted**.
3. Paste the copied URL into **Server URL** and select **Save**.
4. Enter your vault email and master password and select **Log in**.

### Phone app (iOS, Android)

1. Open the Bitwarden app.
2. On the sign-in screen, open **Logging in on** and choose **Self-hosted**.
3. Paste the copied URL into **Server URL** and select **Save**.
4. Enter your vault email and master password and select **Log in**.

A phone cannot reach `127.0.0.1` on your computer: that address always means the phone itself. Use the Tailscale URL printed by the installer, or another HTTPS address that reaches this server. Both the computer and the phone need to be on the same tailnet when you use the Tailscale URL.

### Bitwarden CLI (`bw`)

Check that you have the official Bitwarden CLI (`bw --version`; install it with `npm install -g @bitwarden/cli` if needed). Use the URL from **Settings** in the first command. If you use a local certificate (no Tailscale), set `NODE_EXTRA_CA_CERTS` first so the CLI trusts this machine's certificate:

```sh
export NODE_EXTRA_CA_CERTS="$HOME/.local/share/acrylvault/tls/cert.pem"
bw config server https://127.0.0.1:18443
export BW_SESSION="$(bw login you@example.com --raw)"
bw sync
```

- Replace `you@example.com` with your vault email, and `https://127.0.0.1:18443` with the URL from **Settings** (include the port; keep `https://`).
- `bw login` asks for your master password. `--raw` returns only the session key, which the `export` line stores in `BW_SESSION` for the next commands in that terminal. To use a script, see `bw login --help` (`--passwordenv`).
- If you used `--home DIR`, the certificate is at `DIR/tls/cert.pem`. With a Tailscale URL, its certificate is already trusted, so omit `NODE_EXTRA_CA_CERTS`.
- `bw sync` pulls the latest items. `bw list items` prints them as JSON. `bw logout` disconnects the CLI from this server.

### What Bitwarden apps can and cannot do here

They can log in, sync, and add, edit, move and delete items and folders. They cannot change the master password in this version: change it in the web client under **Settings** (see [Change password](#change-password)). Organizations, attachments, two-step login, Bitwarden Send, emergency access and the Bitwarden web vault are not supported.

If Bitwarden reports a certificate error, see [Certificate warnings](#certificate-warnings).

## Connect an agent

The broker lets an agent use a credential for one allowed API call without ever putting the raw credential in the agent's environment, files or output. The agent gets a scoped token and sends a placeholder; the broker checks the scope, injects the real credential, forwards the call, and removes the credential from the response.

### Before the first agent: add a scope

A fresh install starts with no agent scopes. A scope is one allowed API rule: an exact host, allowed methods and paths, and the vault item it injects. Connect an agent can offer a scope only when the broker policy lists it.

- To install with a policy from the start, put your rules in a file named `policy.json` and run `npx acrylvault up --policy policy.json` on a fresh home. This example allows GET requests to `/hello` on `127.0.0.1:28199` and injects the password of the vault item `echo-token`:

  ```json
  {
    "services": [
      {
        "id": "echo-read",
        "label": "Echo test read",
        "description": "Read Echo test (GET /hello on 127.0.0.1:28199)",
        "hosts": ["127.0.0.1"],
        "ports": [28199],
        "methods": ["GET"],
        "pathPrefixes": ["/hello"],
        "secretId": "echo-token",
        "secretScope": "echo/test",
        "injectHeader": "authorization",
        "injectPrefix": "Bearer ",
        "placeholder": "__echo_token__"
      }
    ]
  }
  ```

- Add a vault item named `echo-token` and enter `echo/test` in its **Broker scope** field so it matches the rule's `secretScope`. The full rule format and more examples are in [operators/agent-broker.md](operators/agent-broker.md).
- To see the available scopes, open **Agents** and scroll to **Available scopes**.

### Connect an agent in the web client

1. Open **Agents** and select **Connect an agent**.
2. Enter an **Agent name**, for example `demo/echo-agent`.
3. Tick each scope under **What may it do?** that the agent may use.
4. Select **Create agent token**.
5. Copy the one-line command shown in **Agent connected**. The token is shown once and is valid for 30 days; only a hash of it is stored on the server. Select **Done**.

![Agents page with Connect an agent and Agent how-to](assets/vault/agents-main-light.png)

![Connect an agent dialog: name and allowed scopes](assets/vault/connect-dialog-light.png)

### MCP one-liner

Give the copied line to the agent. It sets the broker URL and token and starts the MCP server:

```sh
ACRYL_BROKER_URL='http://127.0.0.1:14322' ACRYL_AGENT_TOKEN='<agent token>' npx acrylvault mcp
```

Use the exact line from the dialog: if you installed on other ports or a custom `--home`, its broker URL and port will differ. The MCP server gives the agent three tools:

- `list_services`: lists the scopes the token allows, with plain descriptions and base URLs.
- `call_service`: makes one allowed call by `serviceId` and `path`; the broker injects the credential and never returns it.
- `request_access`: asks you for another scope; the request appears on the **Agents** page.

The **Agent how-to** button on the Agents page shows this line and a raw HTTP example. The full HTTP shape and rule details are in [operators/agent-broker-how-to.md](operators/agent-broker-how-to.md).

### Approve or deny an access request

When an agent uses `request_access`, a pending request card appears at the top of **Agents**. Select **Approve** to add that scope to the agent right away, or **Deny** to refuse it. The decision is recorded in Activity.

![Pending agent access request, desktop light](assets/vault/agents-request-desktop-light.png)

## Activity and revoking

Open **Activity** to see every brokered call, refusal and access request as a readable row: which agent used which service, the time, the method and path, and the status. The green banner confirms that the signed, hash-chained log verifies. Select **Refresh** to reload it.

![Activity: signed log verified and readable rows](assets/vault/activity-desktop-light.png)

To revoke an agent:

1. Open **Agents**.
2. Find the agent under **Connected agents** and select **Revoke**.
3. Confirm with **Revoke agent**.

The agent's token stops working on its next call; the revocation takes effect immediately. Agent tokens expire 30 days after creation.

## Backup and restore

Open **Settings** and find **Backup & export**.

- **Download backup** downloads `acrylvault-backup-YYYY-MM-DD.json`. It contains your vault and broker state files: encrypted items, wrapped keys, broker keys, agent records, scopes and the signed audit log. It is still encrypted, but it also holds the broker keys, so keep it private. You need this file to restore your install, including your connected agents and audit history.
- **Export items** downloads decrypted items as **JSON** or **CSV** for your own records. These files are plain text; keep them somewhere safe and delete them when you no longer need them.

![Settings: Backup & export and Download backup](assets/vault/settings-desktop-light.png)

### Restore from an encrypted backup

These steps restore a backup into a fresh home on a Linux machine with systemd user services. Use the same commands on the machine that will run the restored vault. Use a fresh home, not the running vault you backed up.

1. Install the services on a fresh home (this creates the folders, configuration and HTTPS certificate):

   ```sh
   npx acrylvault up --home "$HOME/acrylvault-restore" --instance acrylvault-restore --no-tailscale
   ```

   Note the printed URL. Keep the output; after restore you will not need a setup code, because your account is inside the backup.

2. Stop the two new services:

   ```sh
   systemctl --user stop acrylvault-acrylvault-restore-vault.service acrylvault-acrylvault-restore-broker.service
   ```

3. Unpack the backup into that home (replace the backup path with your downloaded file):

   ```sh
   BACKUP="$HOME/Downloads/acrylvault-backup-2026-12-20.json" \
   HOME_DIR="$HOME/acrylvault-restore" node - <<'NODE'
   const fs = require("node:fs");
   const path = require("node:path");
   const backup = JSON.parse(fs.readFileSync(process.env.BACKUP, "utf8"));
   const home = process.env.HOME_DIR;
   for (const area of ["vault", "broker"]) {
     const dir = path.join(home, area);
     fs.rmSync(dir, { recursive: true, force: true });
     fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
   }
   for (const [name, text] of Object.entries(backup.files)) {
     const file = path.join(home, name);
     fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 });
     fs.writeFileSync(file, text, { mode: 0o600 });
   }
   console.log("restored", Object.keys(backup.files).length, "files");
   NODE
   ```

4. Start the services again:

   ```sh
   systemctl --user start acrylvault-acrylvault-restore-vault.service acrylvault-acrylvault-restore-broker.service
   ```

5. Open the URL printed in step 1. You see **Welcome back**; log in with the email and master password from before the backup. Your items, agents and Activity log are there.

On macOS the services are launchd agents named `com.acrylvault.acrylvault-restore.vault` and `com.acrylvault.acrylvault-restore.broker`; stop and start them with `launchctl bootout` / `launchctl bootstrap` instead of `systemctl --user`. The relative file paths inside the backup are the same.

## Change password

1. Open **Settings**.
2. Under **Change master password**, enter your **Current password**, a **New password**, and **Confirm new password**.
3. Select **Change master password**.

The vault key is re-protected with the new password; your items stay intact. Bitwarden apps and the CLI log in with the new master password right away. This browser then signs out, so log in again with the new password.

![Settings: Change master password](assets/vault/settings-desktop-light.png)

## Uninstall

For the default install (no `--home` or `--instance`):

```sh
npx acrylvault uninstall
```

For a custom home, pass the same `--home` (and `--instance` if you used one):

```sh
npx acrylvault uninstall --home "$HOME/acrylvault-restore" --instance acrylvault-restore
```

This stops and removes the two user services and deletes the home directory, including the vault and broker state and certificates. The command prints `acrylvault uninstalled.`

To remove the services but keep your data for later:

```sh
npx acrylvault uninstall --keep-data
```

It prints `acrylvault services removed; data kept.` Run `npx acrylvault up` on the same home to start the services again with your existing data.

Before uninstalling, download an encrypted backup from **Settings** if you may want the vault back.

## Troubleshooting

### Setup code expired

The one-time setup code works once and expires after 30 minutes. If the page says **Setup code expired** or you lost the code, run the same install command again on the same home:

```sh
npx acrylvault up
```

If you installed with `--home DIR` or `--instance NAME`, include the same flags:

```sh
npx acrylvault up --home DIR --instance NAME
```

This generates a fresh 30-minute setup code and prints the URL and code again. It does not delete or change your vault items or account. If the vault already has an account, the page asks you to **Set your master password** with the fresh code; enter a new master password and your existing items stay where they are.

### Certificate warnings

When the install uses its local certificate (`https://127.0.0.1:<port>`), the browser shows a warning the first time because this certificate was made on this machine and is not signed by a public authority. Proceed only for this local address:

- Chrome and Edge: select **Advanced**, then **Proceed to 127.0.0.1 (unsafe)**.
- Firefox: select **Advanced**, then **Accept the Risk and Continue**.
- Safari: select **Show Details**, then **visit this website**.

The warning is about trusting this machine's certificate in the browser. Bitwarden apps and the CLI do not show that browser button; they refuse a certificate they do not trust. Choose one of these:

- **Use Tailscale (easiest for apps and phones):** when Tailscale is installed and signed in, a fresh `up` prints a `https://<machine>.<tailnet>.ts.net:8443` URL with a trusted certificate. Use that URL in Bitwarden apps, the CLI and phones on your tailnet. If this install printed `127.0.0.1`, install again into a fresh home (for example `npx acrylvault up --home "$HOME/acrylvault-tailscale" --instance acrylvault-tailscale`) so it picks up Tailscale, or trust the local certificate instead.
- **Trust the local certificate on Linux:** `cert.pem` is in `~/.local/share/acrylvault/tls/` (or `DIR/tls/` for `--home DIR`). To let the CLI and other Node tools trust it for one terminal:

  ```sh
  export NODE_EXTRA_CA_CERTS="$HOME/.local/share/acrylvault/tls/cert.pem"
  ```

  Desktop apps and browsers need the certificate in the system trust store. The commands for macOS, Windows and Linux are in [operators/vault-server.md](operators/vault-server.md#a-certificate-the-apps-accept).
- **Bring your own certificate:** if you put a reverse proxy or a real certificate in front of the vault, run `npx acrylvault up --tls-cert cert.pem --tls-key key.pem --public-url https://vault.example.com` on a fresh home. See [operators/vault-server.md](operators/vault-server.md).

### Port busy

By default `up` uses ports `18443` for the vault and `14322` for the broker. If one is already in use, `up` picks a free loopback port automatically; use the URL it prints. Each install remembers its ports, so later runs keep them.

If you need specific ports, choose two free ports and pass them on a fresh home:

```sh
npx acrylvault up --vault-port 28143 --broker-port 28144
```

An explicitly passed port must be free. Check with `ss -ltn` on Linux (`lsof -nP -iTCP:28143 -sTCP:LISTEN` on macOS). The vault port appears in the printed URL, and the broker port appears in the agent command on the Agents page.

### Bitwarden says the server URL is not secure

Bitwarden clients accept only `https://` URLs. Use the full URL from **Settings** or the installer, including `https://` and the port. A plain `http://` URL is refused. With a local certificate, also see [Certificate warnings](#certificate-warnings).

### More help

- Everything about the server routes, files and certificates: [operators/vault-server.md](operators/vault-server.md)
- Raw agent HTTP calls and broker rules: [operators/agent-broker-how-to.md](operators/agent-broker-how-to.md) and [operators/agent-broker.md](operators/agent-broker.md)
- Design and limits: [operators/threat-model.md](operators/threat-model.md)

## Security model in plain words

acrylvault is a prototype. It has no external security audit yet. Do not put your only copy of an important secret in it; keep a backup and test a restore before you rely on it.

What the vault server sees, and does not see:

- **Items are encrypted on your device.** The web client and the Bitwarden apps encrypt each item with a key derived from your master password before sending it. The server stores ciphertext, item names in ciphertext, sizes and timestamps. It cannot read your usernames, passwords, notes or website addresses.
- **Your master password is never sent.** In our web client, login uses OPAQUE (a password login that does not send the password or a password hash to the server). Bitwarden apps send a derived login hash; the server stores a further hash, never the master password.
- **The server can see metadata:** how many items and folders you have, their sizes, when they change, when you log in, and the server URL you use. That is normal for an encrypted vault and is not hidden.
- **The server cannot stop a modified web client.** Whoever controls the server (or a network attacker who can change the served page) could serve a malicious web client that steals your master password while you type it. That is why the certificate matters and why you should run the vault on a machine you control.
- **The broker can decrypt items while it runs.** To let an agent use a credential, the broker holds a key envelope for your vault. The broker decrypts only the item for an allowed call, in memory, for that one request. It never writes the plaintext into the vault, the audit log, or the agent's response. Anyone who controls the broker host, or can read the vault files and the broker key files together, can recover the vault items. Run the broker on a machine you trust, and keep it on loopback or your private tailnet.
- **An agent gets a scoped token, not the credential.** It can call only the hosts, methods and paths you allowed, and each call and refusal is in the signed Activity log. A scoped token can still abuse an allowed endpoint (for example, an API that lets you delete things); allow only what the agent needs, and revoke it when done. A token also expires: 30 days for tokens made in the Agents page.
- **The audit log is tamper-evident, not off-site.** Activity rows are signed and chained so changes are detectable. Someone who controls the broker host and its keys could rewrite the log; copy the encrypted backup off the machine if you need to keep a trustworthy history.
- **Backups and exports:** the encrypted backup contains the broker keys, so treat it as sensitive. Item exports are plain text; keep them private.
- **Not protected:** a compromised computer, a malicious browser extension, someone watching your screen or keyboard, or a service that ignores the broker's allowed calls. Bitwarden organizations, sharing, attachments, Send, emergency access, two-step login and the Bitwarden web vault are not implemented.

For the full tiers and guarantees, read [operators/threat-model.md](operators/threat-model.md). The vault server installed by `up` accepts no new registrations and listens only on loopback.

## All screenshots and operator docs

Every web client screen is captured at desktop 1440 wide and phone 390 wide, in light and dark themes, under [`assets/vault/`](assets/vault). The full gallery with those tables is in [operators/user-guide.md](operators/user-guide.md#screenshots-every-screen-in-both-layouts-and-themes).

Older operator and library docs live under [`operators/`](operators/):

- [operators/vault-server.md](operators/vault-server.md): server routes, files, certificates, what the operator can see.
- [operators/agent-broker.md](operators/agent-broker.md): broker policy, tokens, guarantees and limits.
- [operators/agent-broker-how-to.md](operators/agent-broker-how-to.md): raw HTTP call shape for agents.
- The vault/broker documentation above; crypto primitives from acrylmicrovmts are documented at https://github.com/acryldev/acrylmicrovmts.
- [operators/architecture.md](operators/architecture.md), [operators/key-hierarchy.md](operators/key-hierarchy.md), [operators/protocol.md](operators/protocol.md), [operators/threat-model.md](operators/threat-model.md), [operators/testing.md](operators/testing.md), [operators/decisions.md](operators/decisions.md), [operators/provenance.md](operators/provenance.md), [docs/README.md](docs/README.md).
- [specs/001-user-owned-vault.md](specs/001-user-owned-vault.md) and [specs/002-broker-vault-bitwarden.md](specs/002-broker-vault-bitwarden.md): design records and proof ledgers.

---

# Project README

- Page: https://acryl.dev/acrylvault/docs/readme
- Source: https://github.com/acryldev/acrylvault/blob/main/README.md
- Project: acrylvault

# acrylvault

**Your passwords and keys, yours alone.** acrylvault is an all-in-one secrets server and secrets broker for agents: a Bitwarden-compatible vault, web client, local MCP server and desktop app for macOS, Windows and Linux.

> Moved from `acryldev/acrylmicrovmts@1b1f6a9` on 2026-12-21. Built on [acrylmicrovmts](https://github.com/acryldev/acrylmicrovmts) for its TypeScript microVM layer and crypto primitives, used as a normal npm dependency; see [NOTICE.md](NOTICE.md) for attributions.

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

Machine-readable install guide: [docs/install.md](docs/install.md) and [docs/llms.txt](docs/llms.txt), served at <https://acryl.dev/acrylvault/install.md> and <https://acryl.dev/acrylvault/llms.txt>.

## acrylvault in 3 steps

acrylvault is a private vault you run yourself: a web client, a server that works with the standard Bitwarden apps, and an optional local broker that lets agents use credentials without ever holding them. Items are encrypted on your device before they reach the server.

### 1. Install the desktop app

Download the installer for your computer from the table above, install and open it. No Node, npm, terminal, port number, certificate or flag is needed. The app starts the local vault on `127.0.0.1` only (inside one microVM on macOS Apple Silicon and Linux KVM, or as a local process elsewhere with the plain reason shown in Settings), chooses free ports, makes its local HTTPS certificate and keeps everything in the OS app-data folder (`~/Library/Application Support/acrylvault`, `%APPDATA%\acrylvault`, `~/.config/acrylvault`).

### 2. Open the app and choose a master password

The first run goes straight to **Create your vault**, with no setup code. Choose your email and a master password and select **Create my vault**. Your master password never leaves your browser.

### 3. Add items, use Bitwarden, connect an agent if you want

- **Add items** in the web client (Items > Add item) or in any Bitwarden app. The vault server stores only encrypted data.
- **Use with Bitwarden:** Settings shows the local server URL with a Copy button and the three illustrated steps for Bitwarden apps and the Bitwarden CLI. The local CA is offered to this computer's trust store so Bitwarden accepts the HTTPS URL.
- **AI agents are optional and off by default.** With the switch off, no broker port is open and acrylvault is a plain password and key vault. Turn on **Let AI agents use selected keys** in Settings to open the local broker on `127.0.0.1`; then connect an agent (the Agents page or the prompt above) and give it scoped tokens. The broker injects allowed credentials, never returns them, and signs every call and refusal into Activity.
- **Tray / menu bar:** Open vault, Lock, Copy server URL for Bitwarden apps, Start at login, Check for Updates..., Quit. Closing the window hides to the tray; Quit stops the local services.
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

---

# acrylvault agent install guide

- Page: https://acryl.dev/acrylvault/docs/install
- Source: https://github.com/acryldev/acrylvault/blob/main/docs/install.md
- Project: acrylvault

# acrylvault agent install guide

Set up acrylvault for me. Read https://acryl.dev/acrylvault/install.md and follow it for this computer: download the acrylvault installer for my operating system and CPU, install and start it, and open the browser at the "Create your vault" page so I can choose my master password. After I have created the vault, ask me to turn on "Let AI agents use selected keys" in Settings (it is off by default), then connect yourself as an agent named "desktop-agent" with the scope the guide lists for a fresh vault, verify the MCP connection, and tell me the one-line MCP command. Do not ask me to run terminal commands, install Node, or paste any key; never print or store my master password.

This file is written for the agent following that prompt. Follow the steps in order for this computer. If a step fails, use the "If it fails" line in that step and tell the user what you are doing in one plain sentence.

## 0. What you need

- Shell access as the user who will use acrylvault.
- The ability to download from GitHub and open a URL in the user's browser.
- Do not ask the user for a password, key, or terminal command. The user only types their new master password in the browser and flips one switch in Settings when asked.
- The desktop app carries its own Node runtime, vault, broker, web client, MCP server and, where supported, the microVM runtime. Nothing else needs to be installed. AI agent access is off by default; with it off, no broker port is open and the app is a plain password and key vault.

## 1. Detect the computer

Run one probe and keep the result:

- macOS: `uname -s` is `Darwin`; `uname -m` is `arm64` (Apple Silicon: asset `acrylvault-mac-arm64.dmg`) or `x86_64` (Intel: `acrylvault-mac-x64.dmg`).
- Windows: `uname -s` starts `MINGW`/`MSYS`/`CYGWIN`, or `powershell -NoProfile -Command "Write-Output $env:OS"` says `Windows_NT`; x64 asset `acrylvault-win-x64.exe`.
- Linux: `uname -s` is `Linux`; x64 asset `acrylvault-linux-x64.deb` and portable `acrylvault-linux-x64.tar.gz`. Check `uname -m` is `x86_64`.
- If the OS/CPU has no listed asset, stop and tell the user plainly which computer types this release supports (macOS Apple Silicon and Intel, Windows x64, Linux x64). Do not try another platform's installer.

Base URL for downloads:
`https://github.com/acryldev/acrylvault/releases/latest/download/`

## 2. Install the app

Use a temporary folder under the user's temp directory, download the asset, verify it is non-empty and has the expected file type, then install:

### macOS

```sh
DMG="$TMPDIR/acrylvault-<arch>.dmg"
curl -fL "https://github.com/acryldev/acrylvault/releases/latest/download/acrylvault-mac-<arch>.dmg" -o "$DMG"
MNT=$(hdiutil attach -nobrowse -readonly "$DMG" | tail -1 | awk -F'\t' '{print $NF}')
mkdir -p "$HOME/Applications"
ditto "$MNT/acrylvault.app" "$HOME/Applications/acrylvault.app"
hdiutil detach "$MNT" -quiet
xattr -dr com.apple.quarantine "$HOME/Applications/acrylvault.app" 2>/dev/null || true
open "$HOME/Applications/acrylvault.app"
```

The first start of an unsigned build may be refused by Gatekeeper; if `open` fails, tell the user to right-click `acrylvault` in Applications/Home Applications and choose Open, or run `open "$HOME/Applications/acrylvault.app"` once more after the user confirms. Never modify security settings.

### Windows (Git Bash)

```sh
curl -fL "https://github.com/acryldev/acrylvault/releases/latest/download/acrylvault-win-x64.exe" -o "$TEMP/acrylvault-win-x64.exe"
MSYS_NO_PATHCONV=1 "$TEMP/acrylvault-win-x64.exe" /S /currentuser
```

Then start the app (the installer path is per-user):

```sh
powershell -NoProfile -Command "Start-Process \"$env:LOCALAPPDATA\\Programs\\acrylvault\\acrylvault.exe\""
```

If SmartScreen blocks the installer, tell the user to click More info then Run anyway on the dialog, then continue with the same command.

### Linux

```sh
curl -fL "https://github.com/acryldev/acrylvault/releases/latest/download/acrylvault-linux-x64.deb" -o /tmp/acrylvault-linux-x64.deb
sudo dpkg -i /tmp/acrylvault-linux-x64.deb || sudo apt-get install -f -y
```

Without sudo, use the portable tarball instead: `curl -fL .../acrylvault-linux-x64.tar.gz -o /tmp/acrylvault-linux-x64.tar.gz && mkdir -p "$HOME/.local/opt/acrylvault" && tar -xzf /tmp/acrylvault-linux-x64.tar.gz -C "$HOME/.local/opt/acrylvault" --strip-components=1`; run `$HOME/.local/opt/acrylvault/acrylvault`.

Start it (detached, so the shell does not wait):

```sh
nohup acrylvault >/dev/null 2>&1 &
```

If `nohup` is unavailable, launch it through the desktop application menu.

## 3. Wait for the app and open the create screen

The app writes a connection file when its local services are ready:

- macOS: `$HOME/Library/Application Support/acrylvault/connection.json`
- Windows: `%APPDATA%\acrylvault\connection.json`
- Linux: `${XDG_CONFIG_HOME:-$HOME/.config}/acrylvault/connection.json`

Poll for the file for up to 60 seconds (for example every 1 s). It contains JSON with `vaultUrl`, `brokerUrl`, `pairingToken` and `agentAccess` (the file is mode 0600, owned by the user; `agentAccess` is false on a fresh install). If it does not appear, check the app's logs in `acrylvault/logs/` beside it and tell the user the plain reason.

Open `vaultUrl` in the user's default browser:

- macOS: `open "$VAULT_URL"`
- Windows: `powershell -NoProfile -Command "Start-Process '$VAULT_URL'"`
- Linux: `xdg-open "$VAULT_URL"`

The browser shows **acrylvault - Create your vault**. Tell the user in one sentence: "In the browser, choose a master password and select Create my vault. Tell me when the vault is open." Do not ask for or type the password yourself.

Poll the local status route with the pairing token until `vaultCreated` is true (for up to 10 minutes):

```sh
curl -sS -H "x-acryl-pairing: $PAIRING_TOKEN" "$VAULT_URL/local/status"
# while waiting: {"vaultCreated":false,"agentAccess":false,...}
# done:         {"vaultCreated":true,"agentAccess":true,"isolation":{"mode":"microvm"...}}
```

If the user says they see an expired-code or setup-code screen, this is not a fresh local vault. Stop and tell the user to open the app again or use the server guide.

## 4. Turn on agent access, then connect yourself as an agent

AI agent access is off by default, and the broker port is closed while it is off. After `vaultCreated` is true, ask the user in one sentence: "In the acrylvault window, open Settings and turn on Let AI agents use selected keys. Tell me when it is on." Do not ask them to run a terminal command.

Poll `/local/status` every 1 second for up to 10 minutes until `agentAccess` is true:

```sh
curl -sS -H "x-acryl-pairing: $PAIRING_TOKEN" "$VAULT_URL/local/status"
# waiting: {"vaultCreated":true,"agentAccess":false,...}
# on:      {"vaultCreated":true,"agentAccess":true,...}
```

When agent access is on, create the agent through the same loopback pairing route (the token is the `pairingToken` from `connection.json`; never print the token):

```sh
curl -sS -X POST -H "x-acryl-pairing: $PAIRING_TOKEN" -H "content-type: application/json" \
  -d '{"agentId":"desktop-agent","services":["vault-status"]}' \
  "$VAULT_URL/local/agent"
```

If the response is HTTP 403 with `Turn on "Let AI agents use selected keys" in Settings first.`, the switch is not on yet: go back to the user and poll `/local/status` again.

The answer has `agent`, `token`, and `oneLine`. `oneLine` is the complete shell line for the local MCP server, for example:

```text
"<app executable>" "<app resources>/mcp.mjs" --broker-url http://127.0.0.1:<brokerPort> --token <token>
```

For a fresh desktop vault the available scope is `vault-status` (a local read-only check that the vault is alive; it needs no credential). Do not request other scopes. If the response says the vault is not created, wait for the user and retry from step 3.

Verify the MCP connection by running `oneLine` and speaking MCP JSON-RPC on stdin: send `initialize` (protocolVersion `2025-06-18`), `tools/list`, then `tools/call` `list_services` `{}` and `tools/call` `call_service` `{"serviceId":"vault-status","path":"/api/alive"}`. Expect `list_services` to include `vault-status` and `call_service` to return `ok: true` and HTTP 200. Close stdin when done. Never print the agent token or the pairing token in your final answer.

Finally give the user the `oneLine` command exactly once and say what it does in one sentence: it starts the MCP server that lets an agent ask the broker for allowed services without seeing credentials. Keep the line in your reply (it contains the agent token) and do not write it into a file unless the user asks.

## 5. If something goes wrong

- **No `connection.json`:** wait 60 s, then read the newest log under `acrylvault/logs/` and say what it says in plain words. On Linux, if the app reports microVM isolation unavailable it still works in local process mode; continue.
- **Browser does not open:** print `vaultUrl` from `connection.json` and tell the user to open it; never open an arbitrary URL.
- **`/local/status` returns 401:** you read the wrong `connection.json` (another user's file or an old one). Use the file for the current OS user and app-data path above.
- **`/local/status` returns 409/503:** the app is still starting or the vault is not created; wait and retry.
- **`agentAccess` stays false:** the user has not found the switch yet. Say again: acrylvault window > Settings > Let AI agents use selected keys. Do not try to open the broker yourself.
- **`POST /local/agent` returns 400 unknown scope:** use exactly `["vault-status"]` for a fresh vault.
- **MCP call fails:** check that `oneLine` was run exactly as printed and that the app is still running; ask the user before quitting or restarting the app.

## 6. Uninstall (only if the user asks)

- macOS: quit the app, move `/Applications/acrylvault.app` (or `$HOME/Applications/acrylvault.app`) to Trash, and remove `$HOME/Library/Application Support/acrylvault`.
- Windows: run the app's uninstaller from Settings > Apps, then remove `%APPDATA%\acrylvault` if the user wants the vault data gone.
- Linux: `sudo apt remove acrylvault` (or remove `$HOME/.local/opt/acrylvault`), then remove `${XDG_CONFIG_HOME:-$HOME/.config}/acrylvault` if the user wants the vault data gone.

Never remove app data unless the user explicitly asks; the vault on disk is encrypted and is their only copy.

---

# Agent setup prompt

- Page: https://acryl.dev/acrylvault/docs/agent-setup-prompt
- Source: https://github.com/acryldev/acrylvault/blob/main/docs/agent-setup-prompt.md
- Project: acrylvault

Set up acrylvault for me. Read https://acryl.dev/acrylvault/install.md and follow it for this computer: download the acrylvault installer for my operating system and CPU, install and start it, and open the browser at the "Create your vault" page so I can choose my master password. After I have created the vault, ask me to turn on "Let AI agents use selected keys" in Settings (it is off by default), then connect yourself as an agent named "desktop-agent" with the scope the guide lists for a fresh vault, verify the MCP connection, and tell me the one-line MCP command. Do not ask me to run terminal commands, install Node, or paste any key; never print or store my master password.

---

# acrylvault v0.1.10 desktop proof record

- Page: https://acryl.dev/acrylvault/docs/assets/desktop/PROOFS
- Source: https://github.com/acryldev/acrylvault/blob/main/docs/assets/desktop/PROOFS.md
- Project: acrylvault

# acrylvault v0.1.10 desktop proof record

Date: 2026-12-21. Test hosts: AION (macOS 26.5, Apple Silicon), mbpi9win (Windows 10), z370n (Ubuntu Linux desktop session). All proofs were run from the downloaded GitHub release assets, not local builds. Live z370n vault services on ports 18443/14322 were left active and untouched during the Linux proof (fresh ports and app data were used).

## Release assets (v0.1.10)

| Asset | Size | SHA-256 |
| --- | --- | --- |
| acrylvault-mac-arm64.dmg | 324013556 | 374ddb5f9c5cf27485ef778814bf0d7f12f43877676fbb2922b2ae740d0ca25c |
| acrylvault-mac-x64.dmg | 166019587 | 2d524d4c96757928dda8e7e880ab5674973c1b091ac2dec701eeec3fbfae6449 |
| acrylvault-win-x64.exe | 132614007 | 077a256b711719f15da1d499dd0017e650891512115204b9bb17eaa18b1bfef1 |
| acrylvault-linux-x64.deb | 255376504 | 430c5b07762e8b892a94d1edf3744464be2c8113d47af78f1621f13d8ed988e3 |
| acrylvault-linux-x64.tar.gz | 302468107 | fe56d4f5e483d92397d78e7129071aa467c6e22bb3b793de6a0b92459a0b779f |

The release workflow ran `npm ci && npm run check` (89 tests) and a packed-app `--smoke` gate on every platform before uploading. npm `acrylvault@0.1.10` was published from the same commit with trusted publishing (provenance) and has bin `acrylvault` -> `bin/acrylvault.js`.

## macOS (AION, Apple Silicon)

- Installed `acrylvault.app` from the downloaded DMG (`codesign --verify --deep --strict` OK).
- Launch went to **Create your vault** with **no setup code field** (0 inputs).
- Created `owner@example.com`; added item **GitHub demo**; item row and copy buttons present.
- Isolation: **microVM on** (desktop log + `/local/status` `{"mode":"microvm"}`).
- AI agent access off by default: `/local/status` reported `agentAccess:false`, connection file `agentAccess:false`, broker port not listening.
- Settings switch **Let AI agents use selected keys**: turning it on restarted the microVM with vault + broker ports; `/local/status` reported `agentAccess:true`.
- Pairing `POST /local/agent` returned `desktop-agent` with `["vault-status"]`; the one-line MCP command (`ELECTRON_RUN_AS_NODE=1 "<app>" "<app>/mcp.mjs" ...`) verified `initialize`, `tools/list`, `list_services` (ok) and `call_service` `vault-status` `/api/alive` (HTTP 200, ok).
- Bitwarden CLI 2026.6: `bw config server`, `bw login`, `bw sync`, `bw list items` returned 1 item `GitHub demo` with decrypted password matching (used `NODE_EXTRA_CA_CERTS` because the headless test host cannot answer the keychain trust prompt).
- Quit via AppleScript closed vault, broker and microVM shim, removed `connection.json` and freed ports; relaunch restarted the microVM, showed **Welcome back**, login worked, `agentAccess:true` persisted and the item was present. Uninstall removed the app bundle and app-data folder; ports closed, no shim left.

## Windows (mbpi9win, Windows 10 x64)

- Installed silently from the downloaded NSIS exe; app launched as `acrylvault 0.1.10 (win32 x64)`.
- **Create your vault** with no setup code field; created account; added **GitHub demo**.
- Isolation: **microVM off** with the exact plain reason (ACRYL microVMs need Linux KVM or macOS Hypervisor.framework); vault + broker ran as loopback child processes.
- AI off by default (broker port closed); Settings switch on restarted services with broker open; `/local/status` `agentAccess:true`.
- Pairing `POST /local/agent` and one-line MCP command (`...\resources\app\mcp.cmd ...`) verified `list_services` (ok) and `call_service` `vault-status` (HTTP 200, ok).
- Bitwarden CLI via npm `@bitwarden/cli`: config server, login, sync, list returned 1 item `GitHub demo` with matching password (used `NODE_EXTRA_CA_CERTS`; see gaps).
- Quit/reopen: services and ports closed; relaunch restarted services, **Welcome back** login worked, `agentAccess:true` persisted, item present. Silent uninstall + app-data removal left no app, data or open ports.

## Linux (z370n, Ubuntu desktop session x64)

- Used the downloaded portable `acrylvault-linux-x64.tar.gz` (extracted and launched with the desktop session environment; `sudo` was not available for `dpkg -i`, and live services were untouched).
- **Create your vault** with no setup code field; created account; added **GitHub demo**. (The first automated create attempt returned a transient `Failed to fetch`; retry succeeded.)
- Isolation: **microVM on** (KVM accessible through `/dev/kvm` ACL); vault + broker ran inside the microVM on loopback ports chosen by the app.
- AI off by default; Settings switch on restarted the microVM with broker port open; `/local/status` `agentAccess:true`.
- Pairing `POST /local/agent`; one-line MCP command (`ELECTRON_RUN_AS_NODE=1 "<app>" "<app>/mcp.mjs" ...`) verified `list_services` and `call_service` (HTTP 200, ok).
- Bitwarden CLI (`/snap/bin/bw`) config server, login, sync, list returned 1 item `GitHub demo` with matching password (used `NODE_EXTRA_CA_CERTS`; see gaps).
- Quit (SIGTERM) closed vault, broker and microVM shim; relaunch restarted the microVM, **Welcome back** login worked, `agentAccess:true` persisted, item present. Removed app folder and `~/.config/acrylvault`; ports closed; live z370n services still active and answering.

## npm registry proof (AION)

`npx --yes acrylvault@0.1.10 --version` printed `0.1.10`; `--help` printed usage; `npx acrylvault@0.1.10 up --home /tmp/... --no-tailscale` exited 0, printed `acrylvault is ready.` and the URL, `/api/alive` answered; `npx acrylvault@0.1.10 uninstall ...` removed it and the port closed.

## Screenshots

- Desktop window captures (1200x840): `docs/assets/desktop/desktop-*.png` (macOS), `docs/assets/desktop/windows/` and `docs/assets/desktop/linux/`.
- Responsive web-client captures (1440 and 390, light and dark): `web-{create,items,agents,activity,settings}-{light,dark}-{1440,390}.png`.
- No live data was used; demo account is `owner@example.com` with test-only credentials.

## Known gaps / notes

- **Windows local CA trust:** `certutil -user -addstore Root` returned `ERROR_NOT_SUPPORTED (0x80070032)` on mbpi9win; the app logged `local CA trust: not trusted` but Settings does not yet show that trust failure/Retry in the UI. Bitwarden CLI proof used `NODE_EXTRA_CA_CERTS`; the copied server URL works for apps that trust the CA.
- **Linux local CA trust:** z370n has no `certutil`/libnss3-tools, so the app logged the plain next-step message and Bitwarden CLI used `NODE_EXTRA_CA_CERTS`.
- **macOS trust prompt** was not answerable on the headless AION session; Bitwarden CLI proof used `NODE_EXTRA_CA_CERTS` (the app window itself trusts its local origin via `certificate-error`).
- **Windows quit/reopen** was exercised by stopping the app and its child services (tray-menu Quit click is not automated on Windows).
- **Linux `.deb`** install was not exercised on z370n (no sudo); the portable tar.gz asset was used. The release workflow built the `.deb`.
- Earlier releases: v0.1.0-v0.1.5 installer notes are marked broken (missing `@acryldev/instance` module); v0.1.6 note lists create-screen/MCP/Bitwarden prelogin fixes; v0.1.8 fixed those; v0.1.9 fixed Windows MCP; v0.1.10 fixed POSIX MCP sandbox/stdio. Use v0.1.10 or later.

---

# acrylvault user guide (full screenshot gallery)

- Page: https://acryl.dev/acrylvault/docs/operators/user-guide
- Source: https://github.com/acryldev/acrylvault/blob/main/docs/operators/user-guide.md
- Project: acrylvault

# acrylvault user guide (full screenshot gallery)

> Start with the [acrylvault guide](../README.md) for the current setup, Bitwarden apps, agents, backup and restore, troubleshooting and security model. This page keeps the full gallery of every screen in both layouts and themes.

acrylvault is a small server and web client for secrets you own. Your items are encrypted in
your browser with the same formats the Bitwarden apps use, so both open the same vault. Agents
use credentials through the broker without ever seeing the raw value.

## 1. Install in one command

```sh
npx acrylvault up
```

The command stages a self-contained copy under `~/.local/share/acrylvault`, creates the vault
and broker state, picks free loopback ports, sets up TLS (a Tailscale certificate and serve proxy
when your Tailscale allows it, otherwise a local HTTPS certificate for this machine), installs
and starts the user services, and prints:

```text
acrylvault is ready.
Open: https://...
Setup code: XXXX-XXXX-XXXX-XXXX-XXXX
```

Open the printed URL in a browser. The setup code is one-time, works for 30 minutes and is never
shown again.

Useful options:

- `--home DIR` keeps all state and runtime files under `DIR`.
- `--policy FILE` copies a broker policy (the scopes agents can be offered) on a fresh install.
- `--vault-port N` and `--broker-port N` choose exact loopback ports.
- `--no-tailscale` skips Tailscale detection and always uses the local certificate.

To remove everything again:

```sh
npx acrylvault uninstall
```

Add `--keep-data` to remove the services but keep the vault and broker state files.

A local self-signed certificate triggers the browser warning once. Choose the option to proceed
for this machine, or use a Tailscale certificate for a warning-free URL.

## 2. Open the vault

On a fresh server the first screen is **Create your vault**. Enter the setup code from the install
output, your email and a master password. Your master password stays in this browser; the server
only receives wrapped keys and encrypted items.

If the server already had an account before the web client (for example a migrated z370n vault),
the first screen is **Set your master password**. Enter the one-time setup code from the install
output and choose a new master password. Your existing items and broker enrollment stay intact,
and the old legacy password file is removed after the claim succeeds.

Later visits show **Welcome back**, where you enter your email and master password.

![Create your vault, desktop light](../assets/vault/create-desktop-light.png)

![Set your master password (existing account), desktop light](../assets/vault/claim-desktop-light.png)

![Items, desktop dark](../assets/vault/items-desktop-dark.png)

## 3. Items

The Items page is your vault. Use the search box to find an item, pick a folder on the left (or
the folder chips on a phone), and use the copy buttons to copy a username or password without
showing it. Select an item to edit it, or use **Add item** to save a new login.

- A **Broker scope** on an item (for example `coolify/z370n`) lets a broker service use that
  item's password for an approved agent without exposing it.
- Folders can be created, renamed and deleted; deleting a folder leaves its items in the vault
  and moves them to No folder.
- Delete inside the edit dialog after confirming.

![Edit an item, desktop light](../assets/vault/item-desktop-light.png)

## 4. Agents

Agents never get a raw credential. You give each agent a scoped token, and the broker injects the
credential only for an allowed call.

1. Open **Agents** and choose **Connect an agent**.
2. Give it a name, tick the scopes it may use, and select **Create agent token**.
3. Copy the one-line command shown once. It sets the broker URL and token and starts the MCP
   server:

   ```sh
   ACRYL_BROKER_URL='http://127.0.0.1:14322' ACRYL_AGENT_TOKEN='<token>' npx acrylvault mcp
   ```

The MCP server exposes three tools: `list_services` (the agent's allowed services in plain words),
`call_service` (make a brokered call with a service id and path), and `request_access` (ask you
for another scope).

When an agent asks for another scope, a pending **Access request** appears on Agents. Choose
**Approve** to add the scope immediately or **Deny** to refuse it. **Revoke** removes an agent's
access on its next call. The Agents page also links to the full Agent how-to with the HTTP call
shape.

![Agents, desktop light](../assets/vault/agents-desktop-light.png)

![Connect an agent, phone light](../assets/vault/connect-phone-light.png)

## 5. Activity

Activity shows the broker's signed audit log as readable rows, for example
`agent all0e/topbar-timing read Coolify`, with the time, request path and status. Refused calls
and access requests appear too. The banner confirms the hash chain and signatures verify.

![Activity, desktop dark](../assets/vault/activity-desktop-dark.png)

## 6. Settings

- **Change master password** re-protects your vault key with the new password and updates both
  the Bitwarden login and the OPAQUE login. Items stay intact, Bitwarden apps use the new password
  right after, and this browser signs out for a fresh login.
- **Use with Bitwarden** shows the server URL with a copy button and three illustrated steps:
  1. In the Bitwarden extension, choose **Self-hosted** under **Logging in on**.
  2. Paste the server URL into **Server URL** and select **Save**.
  3. Log in with your vault email and master password. Your items sync into Bitwarden.
- **Backup & export** downloads an encrypted backup bundle (vault ciphertext, wrapped keys, broker
  keys, scopes and the signed audit log) or exports decrypted items as JSON or CSV. Item exports
  are plain text; keep them somewhere safe. Keep the encrypted backup private too: it contains the
  broker keys needed to restore the install.

![Settings, desktop light](../assets/vault/settings-desktop-light.png)

## 7. Screenshots: every screen in both layouts and themes

All images are real screenshots from the fresh-install walkthrough on Linux: desktop 1440 wide and
phone 390 wide, light and dark.

### Setup and sign in

| Desktop light | Desktop dark | Phone light | Phone dark |
|---|---|---|---|
| ![Create desktop light](../assets/vault/create-desktop-light.png) | ![Create desktop dark](../assets/vault/create-desktop-dark.png) | ![Create phone light](../assets/vault/create-phone-light.png) | ![Create phone dark](../assets/vault/create-phone-dark.png) |
| ![Claim desktop light](../assets/vault/claim-desktop-light.png) | ![Claim desktop dark](../assets/vault/claim-desktop-dark.png) | ![Claim phone light](../assets/vault/claim-phone-light.png) | ![Claim phone dark](../assets/vault/claim-phone-dark.png) |
| ![Login desktop light](../assets/vault/login-desktop-light.png) | ![Login desktop dark](../assets/vault/login-desktop-dark.png) | ![Login phone light](../assets/vault/login-phone-light.png) | ![Login phone dark](../assets/vault/login-phone-dark.png) |

### Items

| Desktop light | Desktop dark | Phone light | Phone dark |
|---|---|---|---|
| ![Items desktop light](../assets/vault/items-desktop-light.png) | ![Items desktop dark](../assets/vault/items-desktop-dark.png) | ![Items phone light](../assets/vault/items-phone-light.png) | ![Items phone dark](../assets/vault/items-phone-dark.png) |
| ![Item dialog desktop light](../assets/vault/item-desktop-light.png) | ![Item dialog desktop dark](../assets/vault/item-desktop-dark.png) | ![Item dialog phone light](../assets/vault/item-phone-light.png) | ![Item dialog phone dark](../assets/vault/item-phone-dark.png) |

### Agents

| Desktop light | Desktop dark | Phone light | Phone dark |
|---|---|---|---|
| ![Agents desktop light](../assets/vault/agents-desktop-light.png) | ![Agents desktop dark](../assets/vault/agents-desktop-dark.png) | ![Agents phone light](../assets/vault/agents-phone-light.png) | ![Agents phone dark](../assets/vault/agents-phone-dark.png) |
| ![Connect desktop light](../assets/vault/connect-desktop-light.png) | ![Connect desktop dark](../assets/vault/connect-desktop-dark.png) | ![Connect phone light](../assets/vault/connect-phone-light.png) | ![Connect phone dark](../assets/vault/connect-phone-dark.png) |
| ![How-to desktop light](../assets/vault/howto-desktop-light.png) | ![How-to desktop dark](../assets/vault/howto-desktop-dark.png) | ![How-to phone light](../assets/vault/howto-phone-light.png) | ![How-to phone dark](../assets/vault/howto-phone-dark.png) |

Extra states: [pending access request, desktop light](../assets/vault/agents-request-desktop-light.png)
and [agent line shown once, desktop light](../assets/vault/connect-token-desktop-light.png).

### Activity and settings

| Desktop light | Desktop dark | Phone light | Phone dark |
|---|---|---|---|
| ![Activity desktop light](../assets/vault/activity-desktop-light.png) | ![Activity desktop dark](../assets/vault/activity-desktop-dark.png) | ![Activity phone light](../assets/vault/activity-phone-light.png) | ![Activity phone dark](../assets/vault/activity-phone-dark.png) |
| ![Settings desktop light](../assets/vault/settings-desktop-light.png) | ![Settings desktop dark](../assets/vault/settings-desktop-dark.png) | ![Settings phone light](../assets/vault/settings-phone-light.png) | ![Settings phone dark](../assets/vault/settings-phone-dark.png) |

---

# Agent how-to: calling Coolify through the credential broker

- Page: https://acryl.dev/acrylvault/docs/operators/agent-broker-how-to
- Source: https://github.com/acryldev/acrylvault/blob/main/docs/operators/agent-broker-how-to.md
- Project: acrylvault

# Agent how-to: calling Coolify through the credential broker

The broker lets an agent make one allowed HTTP call without ever holding the
Coolify token. You need an agent token and the broker's loopback address. The
token is not the Coolify credential; never paste the credential into a command,
a file or a message.

## Easiest path: the Agents page and MCP

In the vault web client open **Agents**, select **Connect an agent**, name it and
tick its scopes, then copy the one-line command (shown once). It sets the broker
URL and token and starts the MCP server:

```sh
ACRYL_BROKER_URL='http://127.0.0.1:14322' ACRYL_AGENT_TOKEN='<agent token>' npx acrylvault mcp
```

The MCP server offers:

- `list_services`: the agent's allowed services, with plain descriptions, base
  URLs, allowed methods and paths.
- `call_service`: `serviceId`, `path`, and optional `method`, `headers`, `body`.
  The broker injects the real credential and returns the upstream response.
- `request_access`: ask the owner for another scope (`serviceId`, optional
  `reason`). The request appears on the Agents page; approving it adds the scope
  on the next call. Revoking the agent on that page stops its token immediately.

The same page links to this guide. The rest of this page shows the raw HTTP shape
for agents that do not use MCP.

## What you receive

- Broker URL: `http://127.0.0.1:14322`
- An agent token scoped to `coolify-read` (short-lived; ask the orchestrator for
  a new one when it expires).
- This scope allows only `GET` on `http://192.168.178.33:8000/api/v1/applications`
  (and paths under it). Any other host, port, method or path is refused.

## Make the read call

Post one JSON request to `/v1/call`. Put the token in `agentToken`; the broker
adds the real `authorization` header. You may send the placeholder
`__coolify_token__` in `headers`, or omit the header; the broker replaces it,
never returns it, and redacts it if Coolify echoes it.

```sh
curl -sS http://127.0.0.1:14322/v1/call \
  -H 'content-type: application/json' \
  -d "$(jq -n --arg token "$AGENT_VAULT_TOKEN" '{
    agentToken: $token,
    url: "http://192.168.178.33:8000/api/v1/applications",
    method: "GET",
    headers: { accept: "application/json", authorization: "__coolify_token__" }
  }')"
```

A successful response is JSON:

```json
{
  "ok": true,
  "status": 200,
  "headers": { "content-type": "application/json" },
  "body": "[Coolify's response text]",
  "decision": {
    "allowed": true,
    "serviceId": "coolify-read",
    "agentId": "z370n/agent-one",
    "host": "192.168.178.33",
    "method": "GET",
    "path": "/api/v1/applications",
    "injected": true,
    "auditHash": "..."
  }
}
```

The `body` is Coolify's text (JSON encoded as a string by the broker wrapper).
The real token is never present in the response, headers or decision.

## A refused call

For a write attempt, the same token is refused before the vault is opened:

```sh
curl -sS http://127.0.0.1:14322/v1/call \
  -H 'content-type: application/json' \
  -d "$(jq -n --arg token "$AGENT_VAULT_TOKEN" '{
    agentToken: $token,
    url: "http://192.168.178.33:8000/api/v1/applications/00000000-0000-0000-0000-000000000000",
    method: "PATCH",
    body: "{}"
  }')"
```

The broker answers HTTP 403 with a readable reason:

```json
{
  "ok": false,
  "code": "E903",
  "message": "PATCH is not allowed for coolify-read"
}
```

Both the allowed read and the refused write are appended to the broker's signed
audit log (`audit.jsonl` in the broker state directory). The orchestrator can
verify the chain offline with `acrylvault broker verify-audit --state DIR`.

## What you must not do

- Do not look for the real Coolify token in your environment, files or the
  response; it is not there.
- Do not put the real token in `headers` or `body`. Use the placeholder or omit
  the header.
- Do not try other hosts, ports, paths or methods; they are refused and audited.
- Treat the agent token like a short password for this one scope. If it leaks,
  it expires; ask for a new one rather than sharing it.

## The owner's side (for context)

The owner edits the login item named `coolify-api-token` in a standard Bitwarden
client connected to the vault server. The broker reads the updated ciphertext on
the next call. The vault item carries a custom field `broker_scope` with value
`coolify/z370n`. The vault server never sees the plaintext item or the Coolify
token; the broker holds it only in memory for the request.

---

# Agent secrets broker

- Page: https://acryl.dev/acrylvault/docs/operators/agent-broker
- Source: https://github.com/acryldev/acrylvault/blob/main/docs/operators/agent-broker.md
- Project: acrylvault

# Agent secrets broker

An agent can **use** a credential without being able to **read** it.

The agent's environment holds a placeholder (`__anthropic_api_key__`) and a short-lived token. The
broker checks the token, resolves the host to a service rule, injects the real credential, forwards
the request, redacts the response, and appends a signed audit record. The credential exists in the
broker process for the duration of one request and nowhere else.

```ts
const response = await broker.handle({
  url: "https://api.anthropic.com/v1/messages",
  method: "POST",
  headers: { "x-api-key": "__anthropic_api_key__" },
  body: JSON.stringify({ model, messages }),
  agentToken,                 // minted by the orchestrator, scoped, short-lived
});
```

Run the demo: `npm run demo:broker`.

---

## Why a broker, and not an env var

An agent that holds a key can be tricked into printing it: prompt injection, a stack trace, a log
line, a `env` in a terminal, a snapshot of its own disk. A placeholder is worth nothing to an
attacker. That is the whole idea.

There are four strengths of "cannot read", and it is worth being precise about which one you are
selling:

| Grade | Mechanism | Cannot read | Cannot exfiltrate | Needs |
|---|---|---|---|---|
| G1 | proxy substitutes the credential | yes | no | broker + placeholder |
| G2 | + agent token, scope, method/path rules, redaction | yes | partly | this module |
| G3 | upstream issues a short-lived scoped token (GitHub App, STS, OIDC) | yes | yes | upstream support |
| G4 | key unsealed only in an attested enclave | yes | yes | TEE |

This module is **G2**. It removes the credential from the agent; it narrows what the agent can do
with it; it does not make an allowed endpoint safe to abuse.

## The three objects

**A stored credential** — a ciphertext plus metadata, exactly the vault record from
`encryptSecret`. The broker is the only component that can decrypt it, and only while a request is
in flight.

**A service rule** — the allow-list entry. Hosts are exact strings; wildcards are rejected at
startup because `*.example.com` is an exfiltration path with extra steps.

```ts
const policy: BrokerPolicy = {
  services: [{
    id: "anthropic",
    label: "Anthropic messages",
    hosts: ["api.anthropic.com"],
    methods: ["POST"],
    pathPrefixes: ["/v1/messages"],
    secretId: "anthropic-api-key",
    secretScope: "provider/anthropic",   // must match the secret's metadata
    injectHeader: "x-api-key",
    injectPrefix: "",                    // e.g. "Bearer " for OpenAI
    placeholder: "__anthropic_api_key__",
    stripResponseHeaders: [],
  }],
};
```

**An agent token** — a signed statement of scope and time:

```ts
const { token } = mintAgentToken({
  agentId: "box-8f2a/claude-code",
  vaultId: "tenant-acryl",
  services: ["anthropic"],
  signer: orchestratorSigner,   // the orchestrator's key, not the agent's
  ttlMs: 5 * 60 * 1000,
});
```

Format: `base64url(payload).signature`, verified with the orchestrator's public key and the
`broker/token` domain. Expiry and scope are inside the signed payload, so neither can be edited.

## Wiring it into a box

```
guest ──► broker (host or sidecar) ──► api.anthropic.com
  env: ANTHROPIC_API_KEY=__anthropic_api_key__
       AGENT_VAULT_TOKEN=<short-lived token>
  egress: only the broker
```

Two properties matter more than the code:

1. **The guest has no other route out.** In ACRYL microVMs egress is a host-side decision, so an
   agent that ignores the proxy settings still cannot reach the internet. In a plain container you
   rely on the agent cooperating with `HTTPS_PROXY`; in a box the network enforces it.
2. **The broker runs outside the guest's trust boundary.** If it shares a machine with the agent,
   an operator (or a kernel bug) is one step from the plaintext. Agent Vault says "separate
   machine"; in our case the broker is on the host, the agent is in the VM, and the stronger
   variant puts the broker in its own VM or under a TEE.

## Wiring it into an existing proxy

`AgentBroker.handle` is a plain async function: give it a URL, method, headers, body and token. A
MITM proxy (agent-vault, `http-mitm-proxy`, Go `goproxy`) can call it per intercepted request and
write the returned bytes back. That makes this module usable as the **policy + vault + audit**
layer behind a proxy you already run, instead of a new proxy to deploy.

## Guarantees, and the limits worth stating

Guaranteed:

- the real credential never appears in the agent's environment, response body, response headers,
  audit records, or the vault dump;
- a host without a rule, a method or path outside the rule, a token without the service, and an
  expired token are refused **before the vault is opened**;
- every allow and every denial is appended to a hash-chained, signed audit log (`verifyAuditLog`);
- the response is redacted even if the upstream echoes the credential back.

Not guaranteed:

- that an allowed endpoint cannot be abused (a token that can create gists can publish data);
- that the operator cannot read the credential at use time — the broker holds plaintext briefly;
- protection from a compromised broker, client, or host;
- any claim stronger than G2 until upstream token exchange (G3) or a TEE (G4) is in place.

Say "the agent cannot reach the key", never "the agent cannot leak".

## Errors

| Code | Meaning |
|---|---|
| `E901` | request denied (bad URL, oversized body) |
| `E902` | host has no service rule |
| `E903` | method or path not allowed for the service |
| `E904` | token invalid, expired, or not scoped for the service |
| `E905` | upstream request failed |
| `E906` | credential unavailable (missing, wrong tenant, wrong scope) |

## Audit

Two event types, both signed with the broker's key:

```
secret.used   { agentId, serviceId, secretId, host, method, path, status }
secret.denied { agentId, code, reason, host, method, path }
```

The chain is verifiable offline and contains no secret material. Export it per tenant and keep it
somewhere the broker cannot rewrite — the value of an audit log is proportionate to where it is
stored.

## Operating notes

- **Token TTL is the revocation lever.** Five minutes for interactive agents, one minute for a
  single tool call. There is no long-lived agent token in this design.
- **One secret per service.** A shared key across five hosts is five reasons not to rotate it.
- **Rotate on use**: bump the secret's `version` in the vault, mint a new ciphertext; old requests
  fail closed (`E906`), and the rollback check in `decryptSecret` rejects an old one.
- **Log decisions, not bodies.** The audit records which endpoint was called, not what was sent.
- **The broker is a high-value target.** It holds plaintext for the duration of a request: keep its
  memory small, its lifetime short, and its dependencies boring.

---

# Architecture

- Page: https://acryl.dev/acrylvault/docs/operators/architecture
- Source: https://github.com/acryldev/acrylvault/blob/main/docs/operators/architecture.md
- Project: acrylvault

# Architecture

Four layers, each one able to say "no" on its own. That separation is the design: the relay does
not need to understand keys, the keyring does not need to understand documents, and the chain
engine does not need to know what a workspace is.

```
                 ┌─────────────────────────────────────────────┐
   apps / demo   │  client/account.ts   server/auth-service.ts │
                 └───────────────┬─────────────────────────────┘
                                 │
                 ┌───────────────▼─────────────────────────────┐
   product       │  relay/   format · server gates · client    │
                 │  audit.ts  box + agent event log            │
                 └───────────────┬─────────────────────────────┘
                                 │
                 ┌───────────────▼─────────────────────────────┐
   authorization │  chain.ts  chains/{user,workspace,document} │
                 │  proof.ts  member-devices commitment        │
                 └───────────────┬─────────────────────────────┘
                                 │
                 ┌───────────────▼─────────────────────────────┐
   secrets       │  keyring.ts  devices · boxes · trace · vault│
                 │  opaque.ts   login + session credentials    │
                 └───────────────┬─────────────────────────────┘
                                 │
                 ┌───────────────▼─────────────────────────────┐
   primitives    │  crypto.ts   BLAKE2b · Ed25519 · X25519 ·   │
                 │              XChaCha20 · HKDF · RFC 8785    │
                 └─────────────────────────────────────────────┘
```

## Modules

| Module | Owns | May import |
|---|---|---|
| `crypto.ts` | encoding, canonicalization, hashing, signatures, AEAD, key wrapping, HKDF | libsodium, node:crypto, canonicalize |
| `opaque.ts` | the PAKE, key stretching policy, server-key pinning, session credentials | crypto, `@serenity-kit/opaque` |
| `keyring.ts` | every key, every wrapper, the derivation trace, the vault | crypto |
| `chain.ts` | the generic signed-log engine | crypto |
| `chains/*` | three transaction schemas + their reducers | chain, keyring (device binding only) |
| `proof.ts` | the commitment over the workspace chain and user chains | crypto |
| `relay/format.ts` | snapshot / update / ephemeral messages | crypto |
| `relay/server.ts` | storage gates: signatures, clocks, ancestry, key generation | format |
| `relay/client.ts` | load, apply, send, snapshot policy | format, server types |
| `audit.ts` | a smaller signed log with no reducer | crypto |
| `client/account.ts` | register/login against any `AuthServer` | opaque, keyring, chains/user |
| `server/auth-service.ts` | the reference control plane | opaque, chains, proof |

Import arrows only point down. `chain.ts` does not import `keyring.ts`; `relay/*` does not import
`server/*`. If you are tempted to break that, the thing you want is probably a callback (see how
`relay/server.ts` takes an `authorize` function rather than importing the workspace chain).

## Runtime boundaries

**Client.** Holds `exportKey` (from OPAQUE) and, in memory only, the main device's private keys.
Unwraps one workspace key per workspace, then derives everything else. Signs chain events and
relay messages with the device's Ed25519 key.

**Control plane.** Stores registration records, encrypted main devices, chain events, proofs and
sessions. Replays the chain reducers on write, so a stored event is always one that the reducer
accepted. Advances nothing on its own: clocks and proofs are client-authored.

**Relay.** Stores snapshots and updates per document. Verifies every signature, enforces one
active snapshot and per-writer clock order, and refuses writes under a stale key generation. It
never sees a key and cannot decrypt a byte.

## Request flows

### Registration

```
client                        server                      notes
startRegistration(pw) ──────────────────────────────────► α blinded, pw never leaves
                              createRegistrationResponse   OPRF evaluated per-credential
finishRegistration(α, β)  ◄──────────────────────────────
  exportKey, registrationRecord
  pin serverStaticPublicKey ──► reject if != pinned
createAndEncryptMainDevice(exportKey)
createUserChain(mainDevice)
finishRegistration(record, encryptedDevice, chainEvent) ─► server replays the chain, then stores
```

### Login

```
startLogin(pw) ─────────────────────────────────────────►
                             startLogin(record | null)   null ⇒ dummy response
finishLogin(response) ◄──────────────────────────────────
  sessionKey, exportKey, serverStaticPublicKey           pin again
                             finishLogin(KE3) ───────────► session { token, sessionKey }
  deriveSessionAuthorization(sessionKey) per request
```

### A write

```
append(content) → flush →
  clock = clocks[self] + 1
  createUpdate(content, aad = canonical(publicDataWithClock))
  sign("relay/update", {nonce, ciphertext, publicData: aad})
  relay.createUpdate →
    verify signature · refSnapshotId is active · clock == expected
    persist · broadcast to subscribers (excluding the author's own snapshot reload)
```

### Reading after being offline

```
getDocument({knownSnapshotId, mode: "delta"}) →
  server returns the active snapshot + the proof-chain entries between the two
  client validates the chain from its trusted entry to the new snapshot (O(chain))
  then verifies and applies the updates in clock order
```

## Why the boundaries are here

- **The relay does not import the chain.** Authorization is injected as
  `authorize({documentId, action, authorization}) => boolean`. That is what lets the same relay
  serve a document store with a completely different permission model.
- **The chain does not import the keyring.** A log of signed events has nothing to do with
  encryption. The one place they touch — a device binding its encryption key — is a single
  signature check inside `chains/*`.
- **The vault lives in the keyring, not in its own package.** It is the same primitive
  (wrap a key, derive per-object keys) applied to the product case. Splitting it would duplicate
  the AAD and versioning rules.
- **`audit.ts` exists separately from `chain.ts`.** An audit record has no state and no
  permissions, only history. Reusing the chain engine there would drag in a reducer contract that
  buys nothing.

## What is deliberately absent

- No CRDT and no editor: the relay is payload-agnostic; `append` takes an opaque string.
- No server-side search: impossible by construction once content is encrypted.
- No messaging / MLS: chain events are unordered logs, not a group ratchet.
- No key transparency yet: device keys are bound into chains, but there is no gossip log for
  "this user's device list changed" beyond the member-devices proof.
- No UI: the demos print; the product layer renders.

---

# Decisions

- Page: https://acryl.dev/acrylvault/docs/operators/decisions
- Source: https://github.com/acryldev/acrylvault/blob/main/docs/operators/decisions.md
- Project: acrylvault

# Decisions

Architecture Decision Records, in the order they constrain later work. Each one records what we
chose, what we rejected, and what it costs. Add new ones at the bottom; do not rewrite old ones —
supersede them.

---

## ADR-001 — Delegate every primitive; implement only the protocol

**Decision.** XChaCha20-Poly1305, BLAKE2b, Ed25519, X25519 and `crypto_box` come from
`libsodium-wrappers-sumo`. OPAQUE comes from `@serenity-kit/opaque` (MIT), which wraps the audited
Rust `opaque-ke` 4.0.0. HKDF-SHA256 comes from `node:crypto`.

**Rejected.** Writing a PAKE, a KSF, or an AEAD by hand. Also rejected: libsodium's
`_unstable_crypto_kdf_hkdf_sha256_*` for HKDF, because its argument order is easy to get wrong and
getting it wrong still produces *stable* keys — the worst failure mode.

**Cost.** `node:crypto` ties this build to Node. A browser build swaps one call for WebCrypto
HKDF; the output bytes are identical, and a test pins them against an independent implementation.

---

## ADR-002 — One hash size everywhere

**Decision.** BLAKE2b-256 (32 bytes) for every hash: chain events, snapshot proofs, audit records,
fingerprints.

**Rejected.** The common split of 32 bytes in relay code and 64 bytes in chain code. It is
harmless until someone compares a hash across the two, and then it is a silent mismatch.

**Cost.** None. 32 bytes is plenty for collision resistance at this scale.

---

## ADR-003 — No outer "robustness tag" on AEAD messages

**Decision.** AEAD messages are `{ciphertext, nonce}`. No HMAC prefix, no fail-fast outer tag.

**Rejected.** Prefixing a 32-byte `crypto_auth` over `nonce‖ciphertext‖aad` keyed with the same
key (a pattern from prior art). It is redundant with Poly1305 and doubles the surface: two
constructions over the same key, one of them hand-assembled.

**Cost.** Garbage reaches the AEAD before it is rejected, which costs one decryption attempt.
Acceptable: the relay rejects unsigned messages before that point, so untrusted bytes rarely
reach a decrypt.

---

## ADR-004 — Sign a structure, not a concatenation

**Decision.** `sign(canonicalize({v:1, ctx, payload}))`.

**Rejected.** `sign(ctx + canonicalize(payload))`. It works only because canonical JSON starts with
`{`, and it has no version slot.

**Cost.** Slightly larger signed bytes (a dozen bytes of JSON overhead). Worth it: adding
`audit/event` later was a one-line change in the domain list.

---

## ADR-005 — An event's identity includes its authors

**Decision.** `eventHash = hash(event)` where the event contains the authors' signatures.
Multi-signature events are assembled *before* they are appended: collect signatures, then emit.

**Rejected.** Storing the transaction hash as the chain head (so that a signature can be appended
later, without invalidating links). That split means "the thing you link to" and "the thing you
verify" are different objects, which is exactly where verification bugs live.

**Cost.** Adding a co-signature requires re-creating the event and re-signing — fine, because the
collect-then-append flow is what a real client does anyway.

---

## ADR-006 — Resolve derivation traces by id, never by position

**Decision.** A trace entry names its parent (`parentId`), and resolution builds a map from
`entryId` to key.

**Rejected.** `trace[trace.length - 1]` / `trace[trace.length - 2]` indexing. It is stable only
while nobody appends, and it silently confuses siblings (a title key is a sibling of a snapshot
key, not its child).

**Cost.** A `Map` per resolution. Irrelevant.

---

## ADR-007 — Clocks count accepted updates

**Decision.** `clocks[writer]` is the number of updates the relay has accepted from that writer
since the active snapshot. The next acceptable value is `count + 1`. Clients derive it from the
snapshot's `parentSnapshotUpdateClocks`, so both sides agree without negotiation.

**Rejected.** A global sequence number (leaks ordering metadata and needs coordination) and a
timestamp (not monotonic under concurrency).

**Cost.** Every writer's clock is visible to anyone who can read the public data. That is the
price of tamper-evident ordering without a trusted clock.

---

## ADR-008 — The relay verifies signatures

**Decision.** The relay re-verifies every snapshot and update signature before storing or
broadcasting it.

**Rejected.** A dumb blob store. That would let any client fill the store with unsigned garbage
that every other client then has to process.

**Cost.** Every write pays one Ed25519 verification. The relay still learns nothing about content.

---

## ADR-009 — Audit is a separate, smaller log

**Decision.** `audit.ts` implements a hash-chained signed record with no reducer and no
permissions.

**Rejected.** Reusing the chain engine for agent and box events. A chain event carries
versioning, `statePerEvent` and type invariants that an audit record does not need; reusing it
would force every audit consumer to implement a reducer.

**Cost.** Two similar-but-different log implementations to maintain. They answer different
questions: "what is the state" versus "what happened, in order, signed by whom".

---

## ADR-010 — The relay is payload-agnostic

**Decision.** Content is an opaque string; `append` and `onContent` are the only hooks.

**Rejected.** Building a CRDT or an editor into the core. It would triple the surface and lock the
product to one document model.

**Cost.** The demo concatenates strings. A real client plugs Yjs or a text buffer into the two
callbacks.

---

## ADR-011 — Recovery is a separate lockbox, not a server-side reset

**Decision.** The master key is wrapped twice: once under the password-derived KEK, once under a
32-byte recovery key shown once. A server-driven password reset cannot recover the master key and
must not pretend to.

**Rejected.** "Forgot password" that silently keeps data. Impossible without either escrow (which
breaks the claim) or a recovery factor.

**Cost.** Losing both the password and the recovery key is data loss. Say so at signup, in the
product, not only in the docs.

---

## ADR-012 — The vault lives in the keyring

**Decision.** Vault primitives (`createVaultMasterKey`, `wrapMasterKey`, `encryptSecret`, recovery,
device wrapper) live in `keyring.ts`.

**Rejected.** A separate `vault` package. It would duplicate the derivation and AAD rules for no
boundary benefit: the vault *is* "wrap one key, derive per-object keys".

**Cost.** `keyring.ts` is the largest module. If it grows further, split by *concern*
(boxes/trace/vault), not by product.

---

## ADR-013 — Provenance is documented, not implied

**Decision.** `docs/provenance.md` names what inspired the design and states plainly that no code
was copied from the AGPL reference application. Dependencies are MIT/Apache-2.0 only.

**Reason.** The architecture is inspired by prior art; the expression is ours. That distinction
has to be written down while it is still true, not reconstructed later.

**Cost.** One page that must be kept honest as the code changes.

---

## ADR-014 - Bitwarden compatibility is written by us, and the project stays MIT

**Decision.** The Bitwarden-compatible server API (spec 001) is written by us in TypeScript. We work from Bitwarden's public help pages and from the requests the official clients make. Vaultwarden (AGPL-3.0) and the Bitwarden server repository (partly the source-available Bitwarden License) are not copied, and the people who implement the API do not read their source. Infisical agent-vault (MIT outside `ee/`) may be used with its notice in `NOTICE.md`; `ee/` never.

**Rejected.** Forking Vaultwarden: full compatibility at once, but its part would be AGPL-3.0, with source owed to every user of the hosted service, and Rust beside this TypeScript core.

**Cost.** We build and keep up the API surface ourselves, and the official clients are our compatibility test. Owner decision 2026-12-03.

---

# How to use it

- Page: https://acryl.dev/acrylvault/docs/operators/how-to-use
- Source: https://github.com/acryldev/acrylvault/blob/main/docs/operators/how-to-use.md
- Project: acrylvault

# How to use it

Everything below is runnable. The three `examples/` scripts are the same code with printing instead
of prose, and `npm run check` proves the whole thing still holds together.

## Install

```sh
npm install            # Node 20+
npm test               # 106 tests
npm run build          # dist/ + .d.ts

npm run demo           # two people, one document, a rotation, a tampering server
npm run demo:vault     # a model key the operator cannot read
npm run demo:microvm   # secrets in a box, snapshot lineage, agent audit log
```

The core entry (`acrylvault`) has no Node-only imports and runs in a browser. The
WebSocket transport lives in a second entry (`acrylvault/ws`) because it needs `ws` and
`node:http`.

## 1. An account

```ts
import {
  InMemoryControlPlane, createAccount, loginAccount,
  serverCreateSetup, serverGetPublicKey,
} from "acrylvault";

const serverSetup = await serverCreateSetup();          // keep this in a KMS
const pinnedServerKey = await serverGetPublicKey(serverSetup); // compile into the client

const server = new InMemoryControlPlane({ serverSetup });

const alice = await createAccount({
  server,
  username: "alice@example.com",
  password: "correct horse battery staple",
  pinnedServerKey,
});
// alice.exportKey is the only long-lived secret the client holds. The server never saw it.

const session = await loginAccount({ server, account: alice, pinnedServerKey });
// session.authorization is the per-request credential; recompute it per request in a real client.
```

`createAccount` / `loginAccount` are the client half. On the server you call the same OPAQUE
functions through `InMemoryControlPlane` (or your own implementation of the small `AuthServer`
interface).

**Do not skip pinning.** `pinnedServerKey` is compared on registration *and* login; a mismatch
throws `E601`. Without it, a server that swapped its OPAQUE setup could capture the password.

## 2. A workspace, an invitation, a proof

```ts
import {
  createWorkspaceChain, addInvitation, acceptInvitation, createMemberDevicesProof,
} from "acrylvault";

const workspaceId = generateId();
const aliceSigner = { publicKey: alice.signer.publicKey, privateKey: alice.signer.privateKey };

server.appendWorkspaceEvent({
  workspaceId,
  event: createWorkspaceChain({ signer: aliceSigner, workspaceId }),
});

const state = server.workspaceState(workspaceId);
const invitation = addInvitation({
  signers: [aliceSigner],
  prevEventHash: state.eventHash,
  workspaceId,
  role: "EDITOR",
  expiresAt: new Date(Date.now() + 86_400_000),
  invitationId: generateId(),
});
server.appendWorkspaceEvent({ workspaceId, event: invitation.event });

// Deliver the seed out of band. `sealInvitationSeed` wraps it to the invitee's exportKey:
const sealed = sealInvitationSeed({
  invitationSigningKeyPairSeed: invitation.invitationSigningKeyPairSeed,
  inviteeExportKey: bob.exportKey,
  workspaceId,
  invitationId: invitation.invitationId,
});

// Invitee side:
const seed = openInvitationSeed({ sealed, inviteeExportKey: bob.exportKey });
const accept = acceptInvitation({
  signer: { publicKey: bob.signer.publicKey, privateKey: bob.signer.privateKey },
  prevEventHash: server.workspaceState(workspaceId).eventHash,
  invitationId: invitation.invitationId,
  workspaceId,
  role: "EDITOR",
  expiresAt: /* from the invitation */ invite.expiresAt,
  invitationSigningPublicKey: invite.invitationSigningPublicKey,
  invitationSigningKeyPairSeed: seed,
});
server.appendWorkspaceEvent({ workspaceId, event: accept });
```

The proof joins the logs:

```ts
const proofData = {
  clock: 1,
  workspaceChainHash: server.workspaceState(workspaceId).eventHash,
  userChainHashes: {
    [alice.userId]: resolveUserChainState({ events: server.userChain(alice.username).events }).currentState.eventHash,
    [bob.userId]:   resolveUserChainState({ events: server.userChain(bob.username).events }).currentState.eventHash,
  },
};
server.putMemberDevicesProof({
  workspaceId,
  data: proofData,
  proof: createMemberDevicesProof({ data: proofData, signer: aliceSigner }),
  authorPublicKey: alice.signer.publicKey,
});
```

## 3. A document

Keys first: one workspace key per device, then a snapshot key derived from it.

```ts
import { buildTrace, createAndEncryptWorkspaceKeyForDevice, deriveKeysFromKeyDerivationTrace } from "acrylvault";

const workspaceKey = createAndEncryptWorkspaceKeyForDevice({
  workspaceId,
  workspaceKeyId,
  receiverEncryptionPublicKey: alice.mainDevice.encryptionPublicKey,
  senderEncryptionPrivateKey: alice.mainDevice.encryptionPrivateKey,
});

const { key: snapshotKey, trace } = buildTrace({
  workspaceKeyId,
  workspaceKey: workspaceKey.workspaceKey,
  steps: [{ context: "snapshot" }],
});

// Any member with the workspace key box can replay the trace and get the same snapshot key.
```

Then the relay:

```ts
const relay = new InMemoryRelayServer({ authorize });
relay.registerDocument({ documentId, workspaceId, workspaceKeyId });

const aliceClient = new SyncClient({
  relay, documentId, workspaceId, workspaceKeyId,
  snapshotKey,
  signer: { publicKey: alice.signer.publicKey, privateKey: alice.signer.privateKey },
  authorization: session.authorization,
  onContent: (content) => apply(content),
});
await aliceClient.load();
await aliceClient.append("Hello.\n");
```

`append` takes an opaque string. A CRDT goes in `onContent` / `append`; the relay does not care.

## 4. The WebSocket transport

```ts
import { startRelayServer } from "acrylvault/ws";   // node side
import { WsRelayPort } from "acrylvault/ws";        // client side too

const handle = await startRelayServer({ relay: serverRelay, port: 8787 });

const port = new WsRelayPort({
  url: handle.url,
  documentId,
  authorization: session.authorization,
});
const client = new SyncClient({ relay: port, /* same options as above */ });
```

`WsRelayPort` reconnects with backoff and reports `connected` through `onStatus`; `SyncClient`
answers that by loading deltas, so a client that slept through a snapshot catches up. Every frame
carries the authorization string; the server decides.

## 5. A capability link

```ts
import { createShareDevice, createShareSnapshotKeyBox, buildShareUrl } from "acrylvault";

const link = createShareDevice({ role: "VIEWER" });

// The link is a virtual device on the document chain.
app.documentChain.push(addShareDocumentDevice({
  signers: [aliceSigner],
  prevEventHash: chainState.eventHash,
  role: "VIEWER",
  device: {
    signingPublicKey: link.shareDevice.signingPublicKey,
    encryptionPublicKey: link.shareDevice.encryptionPublicKey,
    encryptionPublicKeySignature: link.shareDevice.encryptionPublicKeySignature,
  },
}));

// The server stores the token, the role, the encrypted bundle and the session credential.
server.addShareLink({
  token, documentId, workspaceId, role: "VIEWER",
  deviceSigningPublicKey: link.shareDevice.signingPublicKey,
  deviceEncryptionPublicKey: link.shareDevice.encryptionPublicKey,
  ownerEncryptionPublicKey: alice.mainDevice.encryptionPublicKey,
  deviceSecretBoxCiphertext: link.deviceSecretBox.ciphertext,
  deviceSecretBoxNonce: link.deviceSecretBox.nonce,
  websocketSessionKey: `share-${token}`,
});
relay.setShareDevices(documentId, server.shareLinksForDocument(documentId).map((l) => l.deviceSigningPublicKey));

const url = buildShareUrl({
  origin: "https://app.example",
  documentId, token,
  shareDeviceKey: link.shareDeviceKey,   // goes in the fragment, never to the server
});
```

Every snapshot must then carry a box per live share device, or the relay refuses it (`E806`):

```ts
const aliceClient = new SyncClient({
  /* ... */
  shareDeviceBoxes: (snapshotId) =>
    server.shareLinksForDocument(documentId).map((l) =>
      createShareSnapshotKeyBox({
        shareDevice: {
          signingPublicKey: l.deviceSigningPublicKey,
          encryptionPublicKey: l.deviceEncryptionPublicKey,
        },
        ownerDevice: alice.mainDevice,
        documentId,
        snapshotId,
        snapshotKey,
      }),
    ),
});
```

Visitor side:

```ts
const record = server.shareLink(token);
const shareDevice = openShareDevice({
  deviceSecretBox: { ciphertext: record.deviceSecretBoxCiphertext, nonce: record.deviceSecretBoxNonce },
  shareDeviceKey,                       // from the fragment
});
const box = relay.snapshotKeyBoxes(documentId, activeSnapshotId)
  .find((entry) => entry.deviceSigningPublicKey === shareDevice.signingPublicKey);
const visitorKey = openShareSnapshotKeyBox({
  box, shareDevice,
  ownerEncryptionPublicKey: record.ownerEncryptionPublicKey,
  documentId, snapshotId: activeSnapshotId,
});

const visitor = new SyncClient({ /* signer = shareDevice, authorization = record.websocketSessionKey */ });
await visitor.load();
```

Revoke with `server.revokeShareLink(token)` plus `relay.setShareDevices(documentId, [])`. The next
write needs a new snapshot, and the old link's session is gone (`E801`).

## 6. The vault

```ts
import {
  createAccount, loginAccount, createVaultMasterKey, deriveVaultKek, wrapMasterKey,
  unwrapMasterKey, encryptSecret, decryptSecret, createRecoveryKey, createRecoveryLockbox,
} from "acrylvault";

const masterKey = createVaultMasterKey();
const kek = deriveVaultKek(alice.exportKey);
const wrapped = wrapMasterKey({ masterKey, kek });       // store {ciphertext, nonce}

const meta = { tenantId: "t1", scope: "model-key/openai", contentType: "text/plain" };
const sealed = encryptSecret({
  plaintext: "sk-live-…", masterKey, secretId: "secret-openai", version: 1, meta,
});

// Later, on another device:
const next = await loginAccount({ server, account: alice, pinnedServerKey });
const mk = unwrapMasterKey({ box: wrapped, kek: deriveVaultKek(next.exportKey) });
const value = decryptSecret({
  box: sealed, masterKey: mk, secretId: "secret-openai", version: 1, meta,
});
```

A password change is a re-wrap of 32 bytes, not a re-encryption of the data. Recovery is a second
wrapper: `createRecoveryLockbox` / `openRecoveryLockbox`. A server-side password reset cannot
recover the master key, so say so at signup.

## 7. The audit log

```ts
import { appendAuditEvent, verifyAuditLog } from "acrylvault";

const events = [];
let previous;
for (const step of steps) {
  const event = appendAuditEvent({ ...(previous ? { prev: previous } : {}), ...step, signer });
  events.push(event);
  previous = event;
}

verifyAuditLog({ events, allowedAuthors: [operator.signingPublicKey] });
// → { ok: true } or { ok: false, index, reason }
```

Put the current head hash somewhere the tenant trusts if you need "nothing was inserted before
this point".

## 8. Credentials an agent can use but not read

The agent's environment gets a placeholder and a short-lived token; the broker does the rest.

```ts
import {
  AgentBroker, VaultCredentialStore, mintAgentToken, encryptSecret, createVaultMasterKey,
} from "acrylvault";

// 1. the tenant stores the key (ciphertext, as always)
const masterKey = createVaultMasterKey();
const meta = { tenantId: "t1", scope: "provider/anthropic", contentType: "text/plain" };
const sealed = encryptSecret({ plaintext: apiKey, masterKey, secretId: "anthropic", version: 1, meta });
const store = new VaultCredentialStore({
  masterKey,
  records: [{ secretId: "anthropic", version: 1, meta, ciphertext: sealed.ciphertext, nonce: sealed.nonce }],
});

// 2. the orchestrator mints a token for one agent
const { token } = mintAgentToken({
  agentId: "box-8f2a/claude-code",
  vaultId: "t1",
  services: ["anthropic"],
  signer: orchestratorSigner,
  ttlMs: 5 * 60 * 1000,
});

// 3. the broker
const broker = new AgentBroker({
  tokenPublicKey: orchestratorPublicKey,
  auditSigner,
  store,
  policy: {
    services: [{
      id: "anthropic",
      label: "Anthropic messages",
      hosts: ["api.anthropic.com"],
      methods: ["POST"],
      pathPrefixes: ["/v1/messages"],
      secretId: "anthropic",
      secretScope: "provider/anthropic",
      injectHeader: "x-api-key",
      placeholder: "__anthropic_api_key__",
    }],
  },
  fetch: globalThis.fetch,
});

// 4. the agent's request
const response = await broker.handle({
  url: "https://api.anthropic.com/v1/messages",
  method: "POST",
  headers: { "x-api-key": "__anthropic_api_key__" },
  body: JSON.stringify({ model, messages }),
  agentToken: token,
});
```

What the agent's box contains: `ANTHROPIC_API_KEY=__anthropic_api_key__` and the token. What it never
contains: the key, in the environment, on disk, or in a snapshot.

[agent-broker.md](agent-broker.md) covers the policy fields, the four grades of "cannot read", how to
put this behind an existing MITM proxy, and the limits you must not paper over.


## Common tasks

| You want to… | Use |
|---|---|
| check a message is from a member | the relay's `authorize` callback → `control.authorizeDocumentAction` |
| prove what the membership was at time T | `isValidMemberDevicesProof` with the proof and the past proof |
| rotate after removing a member | `relay.rotateWorkspaceKey` + a fresh snapshot key + `rotateKey` |
| give a bot read-only access | a capability link with role `VIEWER` |
| let a visitor edit | role `EDITOR`; the relay allows `write-update` |
| stop a visitor | `revokeShareLink` + `setShareDevices(…, [])` + rotation |
| encrypt box snapshots | a trace step `{ context: "snapshot" }` per box, then AEAD with that key |
| get a browser build | import `acrylvault` (no Node imports) |
| let an agent use a key without holding it | `AgentBroker` + a service rule + a scoped token |

## Gotchas that will bite you

- **A snapshot key is per snapshot.** After taking a snapshot, derive the next one; reusing the key
  is allowed by the code but defeats per-snapshot forward secrecy.
- **Share boxes are not optional** while a link exists. The relay compares the set exactly.
- **Authorization is server-side.** The client only sends a credential; there is no client-side
  `authorize` hook to forget to implement.
- **`append` throws on `E801`**, and retries only the retryable cases (`E802` → snapshot). Do not
  swallow it.
- **Clock tables are copied, never aliased.** If you build your own messages, copy
  `parentSnapshotUpdateClocks`; a later tick must not mutate signed data.
- **`serverLoginState` is single-use and short-lived.** Ten seconds is not a suggestion.
- **The session key is known to the server.** Encrypt it at rest and delete it on logout.

## Where the demo lives

`npm run demo:web` builds the library and starts the control room on
<http://localhost:4173>. The page that ships on the site is a capture of the same page; the
screenshots in the README come from it.

Live: **<https://acryl.dev/acrylvault>** · Explainer:
[`docs/assets/video/how-it-works.mp4`](assets/video/how-it-works.mp4).

## Next

- [docs/architecture.md](architecture.md) — the module map and why the boundaries are there
- [docs/protocol.md](protocol.md) — byte layouts, AAD, clocks, error registry
- [docs/threat-model.md](threat-model.md) — what the claims mean before you print them

---

# Key hierarchy

- Page: https://acryl.dev/acrylvault/docs/operators/key-hierarchy
- Source: https://github.com/acryldev/acrylvault/blob/main/docs/operators/key-hierarchy.md
- Project: acrylvault

# Key hierarchy

One password becomes one key. That key becomes one master key. The master key becomes one
workspace key per workspace. Everything below a workspace key is *derived*, never distributed.

```
password
  │  OPAQUE (RFC 9807) — the server participates but never learns the password or the output
  ▼
exportKey                     64 bytes, client only, stable for the life of the password
  ├─ HKDF("m_device") ──────► main-device KEK ──AEAD──► main device keys   (server stores the blob)
  └─ HKDF("vault")    ──────► vault KEK        ──AEAD──► master key MK     (server stores the blob)
                                                          ├─ DEK(secretId, version) ─► secret
                                                          ├─ recovery wrapper
                                                          └─ device wrapper
main device
  ├─ Ed25519 ── signs chain events, relay messages, audit records
  └─ X25519  ── receives the workspace key in a key box
  ▼
workspace key                 32 random bytes, one per generation
  │  wrapped per device: crypto_box( key ‖ workspaceKeyId ‖ workspaceId ‖ [0,0] )
  └─ HKDF chain, published as a trace:
        folder__ ──► folder key ──► folder__ ──► child folder
                          └─ snapshot ──► snapshot key ──► doctitle
                                                       └─ comment_
```

## Every key, and who can get it

| Key | Derived from | Client holds | Server holds | Rotates when |
|---|---|---|---|---|
| `exportKey` | password + OPRF + envelope nonce | yes, memory | **never** | password change |
| main-device KEK | `kdf(exportKey, "m_device")` | yes, transiently | never | password change |
| main device keys | random, wrapped | yes, memory | ciphertext only | new account |
| device keys | random, per device | yes | public halves + binding | device add/remove |
| `sessionKey` | OPAQUE 3DH | yes | **yes** (by design) | every login |
| vault KEK | `kdf(exportKey, "vault")` | yes, transiently | never | password change |
| master key `MK` | random, wrapped twice | yes, memory | ciphertext only | compromise only |
| `DEK(secretId, version)` | `kdf(MK, "vault", H(secretId‖version))` | yes, transiently | never | per secret version |
| recovery key | random, shown once | user keeps it | lockbox only | on use |
| workspace key | random per generation | yes, after unwrap | ciphertext boxes only | membership change |
| folder key | `kdf(parent, "folder__")` | derive on demand | trace entry only | parent change |
| snapshot key | `kdf(folder, "snapshot")` | yes | trace entry only | each snapshot |
| title key | `kdf(snapshot, "doctitle")` | derive on demand | trace entry only | each snapshot |
| comment key | `kdf(snapshot, "comment_")` | derive on demand | trace entry only | each snapshot |
| share-device key | random, in the URL fragment | link holder | ciphertext + per-snapshot boxes | revoke |

## The trace

Public metadata per derived key:

```json
{ "entryId": "…", "subkeyId": "…", "parentId": "…", "context": "snapshot" }
```

`entryId` is a name; `subkeyId` is the HKDF salt; `parentId` points at the parent entry.

Resolution walks the entries and derives each key from its parent. It is keyed by `entryId`, not
by array position: appending an entry never invalidates another, and two siblings (a snapshot and
a title key, both children of the folder) cannot be confused.

Publishing the trace leaks tree depth, rotation count and the *shape* of the document tree. It
leaks no key material, because deriving requires the workspace key.

## What a new snapshot buys

Each snapshot uses a fresh `subkeyId`, therefore a fresh snapshot key. Consequences:

- A newly added member who gets the workspace key can read from *now on*; they cannot read
  earlier snapshots unless somebody also hands them those snapshot keys.
- A removed member keeps whatever they already decrypted and cannot read new snapshots.
- Rotation is triggered by policy, not by the server: the client takes a snapshot when the
  member-devices proof hash changed or after 100 updates.

## Rotation walkthrough

Revoking a member:

1. An admin signs `remove-member`; the control plane replays the reducer and appends it.
2. The member-devices proof advances (`clock + 1`, the removed user's chain hash deleted).
3. A new workspace key is minted at `generation + 1` and wrapped for the remaining members'
   devices — including the caller's own main device, or they lock themselves out.
4. The old member's key boxes are deleted.
5. The relay bumps the document's key generation and sets `requiresSnapshot`.
6. The next writer's update is refused (`E802`), so it takes a snapshot under a fresh snapshot
   key, carrying a `workspaceKeyId` that matches the new generation.

The old member still holds the old workspace key and old snapshot keys. They can read history;
they cannot produce a write the relay will accept.

## Failure modes worth designing for

- **Lost password, no recovery key** ⇒ the master key is unrecoverable. This is the honest cost
  of the design; the product must say so at signup.
- **Wrong password** ⇒ `finishLogin` returns `null`, not an error with a reason.
- **Server hands you another user's main device** ⇒ the decrypted signing key does not match the
  user chain, and login aborts.
- **Server swaps a key box for another workspace or rotation** ⇒ the field check after decryption
  fails (`E503`/`E504`).
- **Key box for a device you no longer have** ⇒ decryption fails closed; ask for a new box.

---

# MicroVMs: how the core plugs into a box

- Page: https://acryl.dev/acrylvault/docs/operators/microvms
- Source: https://github.com/acryldev/acrylvault/blob/main/docs/operators/microvms.md
- Project: acrylvault

# MicroVMs: how the core plugs into a box

ACRYL microVMs run untrusted code in a hardware-isolated VM with a persistent disk, snapshots,
clones and a host-side secret proxy. This library supplies the three things that product needs and
a notes app does not.

## 1. Secrets that reach the workload but not the operator

The box already has the right enforcement point: a secret is bound to hosts and headers, the guest
holds a placeholder, and a proxy on the host substitutes the real value on egress. That gives you
two modes with very different claims.

### Proxy mode (default)

```
tenant vault ──(operator can decrypt)──► host proxy ──real key──► api.openai.com
guest env: OPENAI_API_KEY=acryl-proxy:<id>          (plaintext never in the guest)
```

- **Guest** never sees the value; snapshots and disk images cannot contain it.
- **Operator** can decrypt it, because the proxy must hold it in memory.
- **Claim:** "your key is not in the VM, not in snapshots, not in the repo."

### Attested mode

```
tenant vault ──► browser wraps DEK to the box's ephemeral key ──► guest unwraps, uses, zeroizes
```

- **Guest** holds the plaintext for the session; nothing on the host does.
- **Operator** cannot decrypt without the guest's private key (which lives only in the VM).
- **Claim:** "we cannot read your key while your box runs." Still tier B, not D: a hypervisor
  operator could dump guest memory if they also control the host. Say so.

Switch modes per secret, not per product: a model key often wants attested mode, a webhook signing
secret used by the proxy wants proxy mode.

## 2. Snapshots and clones without a key service

`buildTrace` makes the lineage explicit:

```
workspace key ──► folder__ ──► snapshot (subkeyId A) ──► keyA     trunk
                             └► snapshot (subkeyId B) ──► keyB     clone
```

- A clone gets its own snapshot key from the same workspace key, so branching is free.
- The trace is public metadata; no key server is involved.
- Encrypted snapshots carry `workspaceKeyId` in their public data, so a write under a rotated
  generation is refused by the relay (`E802`) instead of being silently accepted.

Revocation: mint workspace key `generation + 1`, wrap it for the remaining devices, delete the
revoked boxes, bump the relay's generation. The removed member keeps old snapshots and cannot
write or read new ones.

## 3. An audit trail the operator cannot rewrite

`appendAuditEvent` produces:

```
{ v, prevHash, author, body: { type, at, data }, signature }
```

Five event types cover the interesting surface:

| Event | Data |
|---|---|
| `box.created` | boxId, image, cpu, memory |
| `secret.attached` / `secret.rotated` / `secret.revoked` | boxId, secretId, host, mode |
| `box.snapshot` / `box.cloned` / `box.exported` | boxId, snapshotId, parentId |
| `agent.session.started` | sessionId, agent, model |
| `tool.called` | sessionId, tool, target host (never arguments containing secrets) |

Verify offline with `verifyAuditLog({ events, allowedAuthors })`. Put the current head hash in the
tenant's proof object if you want a third party to be able to check "nothing was inserted before
this point".

## 4. Identity

Reuse the account layer:

- one **main device** per tenant (the laptop or the CI runner),
- **temporary web devices** with a 24-hour expiry for the dashboard,
- **share devices** for a box's published preview link.

A box does not need its own long-lived keypair; it is a *resource* owned by a tenant, and its
secrets are wrapped to the box's ephemeral key at start.

## 5. What to build next, in order

1. **Vault wiring** (`secrets` + `vaults` tables, keys from `exportKey`). Highest value, smallest
   surface.
2. **Secret source for the proxy** — replace the operator's plaintext store with the vault.
3. **Attested mode** — box keypair in the guest, wrapper minted by the browser at start.
4. **Snapshot encryption** with a derivation trace, on top of the existing snapshot/clone code.
5. **Audit log** emission from the existing lifecycle events, plus a `verify` CLI.
6. **Share-link previews** — capability URL with the key in the fragment.

## 6. Open questions for the product

- Is the hero claim "EU-hosted" or "we cannot read your keys"? They buy different work.
- Which secrets are per-tenant and which are per-box? This decides the wrap granularity.
- Do boxes survive a tenant leaving? If yes, the audit head must be exported with the box.
- Does a snapshot taken before a rotation stay readable to the *new* members? Decide explicitly;
  the current answer is "no, unless someone re-wraps it".

---

# Protocol

- Page: https://acryl.dev/acrylvault/docs/operators/protocol
- Source: https://github.com/acryldev/acrylvault/blob/main/docs/operators/protocol.md
- Project: acrylvault

# Protocol

Everything on this page is normative: a second implementation has to produce the same bytes.
Where a value is a constant, it is written exactly as the code writes it.

## 1. Conventions

| Rule | Value |
|---|---|
| Binary encoding | base64url, **no padding** (`URL_SAFE_NO_PADDING`) |
| Identifier | 24 random bytes → 32 characters |
| Subkey id | 16 random bytes → 24 characters |
| Canonicalization | RFC 8785 (JCS), then UTF-8 bytes |
| Hash | BLAKE2b-**256**, 32 bytes, base64url |
| Signature | Ed25519 detached, base64url |
| Content encryption | XChaCha20-Poly1305-IETF, 24-byte random nonce |
| Key wrapping | X25519-XSalsa20-Poly1305 (`crypto_box_easy`), 24-byte nonce |
| Symmetric short secret | XChaCha20-Poly1305 with a derived key (not `secretbox`) |

Two objects are equal-hashed only after canonicalization; nothing relies on `JSON.stringify`
property order.

## 2. Domain separation

A signature covers a structure, never a concatenation:

```
signed bytes = canonicalize({ v: 1, ctx: <domain>, payload: <object> })
signature    = crypto_sign_detached(signed bytes, privateKey)
```

`ctx` comes from a closed set. A verifier that does not know the `ctx` **rejects**; it does not
fall back.

```
chain/user              chain/workspace          chain/document
chain/invitation        proof/member-devices
relay/snapshot          relay/update             relay/ephemeral
relay/ephemeral-proof
key/device-bind         doc/title                doc/folder
doc/comment             auth/session-token       audit/event
```

Rationale: `ctx + json` (the common shortcut) works only because JSON starts with `{`; the
structured form removes that assumption and reserves a version slot.

## 3. Key derivation

```
prk = HKDF-SHA256-Extract(salt = base64url-decode(subkeyId), ikm = key)
out = HKDF-SHA256-Expand(prk, info = <context string>, L = 32)
```

Contexts: `m_device`, `folder__`, `snapshot`, `doctitle`, `comment_`, `wsinvite`, `vault`,
`session_datetime`, `session_token`.

Two constants matter:

| Purpose | Salt | Context |
|---|---|---|
| Main-device envelope | `AAAAAAAAAAAAAAAAAAAAAA` (16 zero bytes) | `m_device` |
| Vault KEK | 16 bytes of `0x07` | `vault` |

The fixed salt is deliberate: the same password on a second device must derive the same KEK.
Salts are *public metadata*; they are not secrets.

## 4. Byte layouts

These are the only places where field order is load-bearing. Each layout is checked field by
field **after** decryption, because the box itself only proves *who* minted it, not *what* it was
minted for.

### 4.1 Workspace key box — 82 bytes

```
00           domain byte (workspace key)
00           version byte
24 bytes     workspaceId
24 bytes     workspaceKeyId
32 bytes     workspaceKey
```

Sender: `crypto_box_easy(plaintext, nonce, receiverEncryptionPk, senderEncryptionSk)`.
Receiver checks in order: domain → version → `workspaceId` → `workspaceKeyId` → key length.
Failures: `E501`, `E502`, `E503`, `E504`, `E505`.

### 4.2 Snapshot key box — 82 bytes

```
01           domain byte (snapshot key)
00           version byte
24 bytes     documentId
24 bytes     snapshotId
32 bytes     snapshotKey
```

Note the field order differs from the workspace box: document, then snapshot.

### 4.3 Main-device envelope

```
plaintext = JSON({
  kind, signingPublicKey, signingPrivateKey,
  encryptionPublicKey, encryptionPrivateKey,
  encryptionPublicKeySignature, createdAt
})
ciphertext = AEAD(plaintext, aad = "m_device/v1", key = kdf(exportKey, "m_device", zeroSalt))
```

Only `{ciphertext, nonce}` is stored. The plaintext is written to memory and never to disk.

### 4.4 Ephemeral message plaintext

```
[type:1][sessionId:24][counter:4 LE][content...]
```

`type ∈ {initialize:1, proofAndRequestProof:2, proof:3, message:4}`. The type and the session id
are *inside* the ciphertext: presence leaks nothing to the relay.

## 5. Signed chain events

```
event = { v: 1, authors: [{ publicKey, signature }], transaction: {...} }

signed payload = { prevEventHash, transaction }
eventHash      = hash(event)                  // authors block included
```

Every author signs the same payload; multi-signature events are assembled **before** appending.

### 5.1 Reducer order (`applyEvent`)

The order is the protocol; a reimplementation that reorders these checks will accept events this
one rejects.

```
1. parse shape and transaction schema                → E401
2. verify every author signature                     → E404
3. transaction.version > knownVersion                → E402
4. create?   state must be undefined, prevHash null  → E401 / E405
   update?   version >= state.eventVersion           → E403
             state.eventHash === prevEventHash       → E405
5. type-specific invariants                          → E406, E41x
6. apply, set eventHash and eventVersion
```

`resolveState` returns `{ currentState, statePerEvent }`, where `statePerEvent[hash]` is the state
**as of that event**. That is what allows verifying history and rotating keys without replaying
from scratch.

### 5.2 User chain

| Transaction | Extra fields |
|---|---|
| `create` | `id`, `email`, `encryptionPublicKey`, `encryptionPublicKeySignature` |
| `add-device` | `signingPublicKey`, `deviceSigningKeyProof`, `encryptionPublicKey`, `encryptionPublicKeySignature`, `expiresAt?` |
| `remove-device` | `signingPublicKey` |

Invariants: the author of an update must be a current device; the new device must prove
possession of its own key (`sign("chain/user", {prevEventHash})`); its encryption key must be
bound to its signing key; the main device cannot be removed (`E406`); a removed device cannot be
re-added.

### 5.3 Workspace chain

`create`, `add-invitation`, `accept-invitation`, `add-member`, `update-member`, `remove-member`,
`remove-invitations`.

Invitations are **capabilities**: a fresh Ed25519 keypair signs
`{purpose:"invitation", workspaceId, invitationId, invitationSigningPublicKey, role, expiresAt}`.
The seed is delivered out of band and is not stored with the event. Acceptance signs the same
payload with `purpose:"accept"` and the invitation key; the reducer compares role, expiry and
public key against the stored invitation before admitting the member.

Guards: only current admins may change membership (`E414`); the last member (`E411`) and the last
admin (`E412`) cannot be removed; a no-op role change is rejected (`E418`); an invitation can be
accepted once (`E415`).

### 5.4 Document chain

Share devices with role `EDITOR | COMMENTER | VIEWER`. Same shape; no main-device rule and no
device proof (a share device is minted by the owner, not by itself).

## 6. Member-devices proof

```
data  = { clock, workspaceChainHash, userChainHashes: { userId -> hash } }
hash  = hash({ ...data, version })                 // 32 bytes
proof = { hash, hashSignature, version, clock }
sig   = sign("proof/member-devices", { hash })
```

Verification (in this order, all must pass):

```
1. proof.version <= knownVersion
2. pastProof ? proof.version >= pastProof.version : true
3. pastProof ? proof.clock  >  pastProof.clock    : true
4. hash({...data, version}) === proof.hash
5. proof.clock === data.clock
6. verify signature over { hash } by authorPublicKey
```

The whole check returns `false` on any error; it never throws. This is the object that lets a
verifier answer "which devices were allowed at logical time T" without trusting live tables.

## 7. Relay messages

Common envelope:

```
{ ciphertext, nonce, signature, publicData }
aad       = canonicalizeAndToB64(publicData)
signature = sign(domain, { nonce, ciphertext, publicData: aad })
```

The same `aad` string is used for the AEAD and inside the signature, so relocating a ciphertext
to another document, snapshot or clock breaks both.

### 7.1 Snapshot

```
parentSnapshotProof = hash({ grandParentSnapshotProof, parentSnapshotId,
                             parentSnapshotCiphertextHash })
```

For an initial snapshot, `parentSnapshotId` and `parentSnapshotProof` are `""`.

Verification: signature (`E111`) → `docId` (`E113`) → ancestry (`E112`) → clock replay for this
client (`E102`) → decrypt (`E101`). Ancestry is either a direct parent check or a proof-chain
walk that validates both ends and every interior link.

### 7.2 Update

Public data carries `refSnapshotId` and `clock`. Rules:

```
refSnapshotId !== activeSnapshotId   → E213 (ignore)
clock <= currentClock                → E214 (ignore)
clock !== currentClock + 1           → E202 (fatal)
```

`currentClock` is the snapshot's `parentSnapshotUpdateClocks[writer] ?? 0`. Clocks are per-writer,
logical and snapshot-scoped; there is no global time.

### 7.3 Ephemeral (presence)

Handshake, from the perspective of the receiver:

| incoming | unknown session | known session |
|---|---|---|
| `initialize` | reply proof + request proof | reply proof |
| `proof` / `proofAndRequestProof` | register session, optionally reply proof | same |
| `message` | reply proof + request, drop (`E302`) | accept iff `counter > stored` else `E303` |
| unknown type | `E305` | `E305` |

The session proof signs `{remoteSessionId, currentSessionId}` — both — so it cannot be reflected.

## 8. Session credentials

```
sessionToken     = kdf(sessionKey, "session_token",    16 bytes of 0x01).key
datetimeSubkey   = kdf(sessionKey, "session_datetime", b64(isoTimestamp)).key
authorization    = sessionToken | iso | datetimeSubkey
```

The server recomputes `datetimeSubkey` from its stored session key and accepts only inside the
window (default 5 minutes; 3 hours is the long-lived socket variant). A captured header is
useless later, and every request is unlinkable to the previous one.

Known limitation: the server must store `sessionKey` to recompute. Encrypt it at rest, scope it to
the session row, and delete on logout.

## 9. Vault

```
KEK      = kdf(exportKey, "vault", 16 bytes of 0x07)
MK       = 32 random bytes, wrapped: AEAD(MK, "vault/mk/v1", KEK)
DEK      = kdf(MK, "vault", b64(sha256(secretId|version)[0..16]))
secret   = AEAD(plaintext, aad, DEK)
aad      = canonicalize({ v:1, purpose:"vault/secret", tenantId, scope, contentType,
                          secretId, version })
```

Recovery lockbox: `AEAD(MK, "vault/recovery/v1", kdf(recoveryKey, "vault", 0x07…))`.
Device wrapper: `crypto_box(MK, devicePk, deviceSk)` — a self-box, so a reload does not need the
KEK and the password.

Because the AAD includes `secretId` and `version`, a server cannot move a ciphertext to another
secret, and a rolled-back `version` fails to decrypt.

## 10. Audit log

```
event     = { v:1, prevHash, author, body: { type, at, data }, signature }
signature = sign("audit/event", { prevHash, body })
eventHash = hash(event)
```

Verification walks the log: `prevHash` must equal the previous `eventHash`, the signature must
verify, and optionally the author must be in an allow-list. Reordering and truncation are both
detected.

## 11. Error registry

Stable strings; they never change meaning. Fatal means "the document cannot be trusted further".

| Code | Meaning | Fatal |
|---|---|---|
| E100 | unhandled snapshot failure | yes |
| E101 | snapshot decryption failed | yes |
| E102 | clock replay for this client | yes |
| E103 | snapshot key unavailable | yes |
| E104 | client validity check threw | yes |
| E105 | apply snapshot threw | yes |
| E110 | snapshot does not parse | no |
| E111 | snapshot signature invalid | yes |
| E112 | snapshot ancestry invalid | yes |
| E113 | snapshot docId mismatch | yes |
| E114 | client not allowed | yes |
| E115 | proof chain broken | yes |
| E200 | unhandled update failure | no |
| E201 | update decryption failed | no |
| E202 | update clock jumped | yes |
| E211 | update does not parse | no |
| E212 | update signature invalid | no |
| E213 | update references another snapshot | no |
| E214 | update clock is a replay | no |
| E215 | client not allowed (update) | no |
| E300–E308 | ephemeral failures (`E303` replay, `E308` signature) | no |
| E401 | chain event does not parse | yes |
| E402 | unknown version | yes |
| E403 | version downgrade | yes |
| E404 | signature invalid | yes |
| E405 | `prevEventHash` mismatch | yes |
| E406 | main device removal | yes |
| E411 | last member | yes |
| E412 | last admin | yes |
| E413 | role change rejected | yes |
| E414 | not an admin decision | yes |
| E415 | invitation invalid / expired / used | yes |
| E416 | entity already exists | yes |
| E417 | entity missing | yes |
| E418 | role no-op | yes |
| E421–E424 | proof version / regression / clock / hash | yes |
| E501–E505 | key box field mismatch | yes |
| E506 | trace does not resolve | yes |
| E601 | pinned server key mismatch | yes |
| E602 | login attempt expired or reused | yes |
| E603 | session credential invalid | yes |
| E701 | vault unlock failed | yes |
| E702 | AEAD authentication failed | yes |
| E801 | not authorized | no |
| E802 | rotation required (new snapshot) | no |
| E803 | snapshot based on outdated snapshot | no |
| E804 | snapshot misses updates | no |
| E805 | update clock incorrect | no |
| E806 | malformed input | no |
| E807 | document not found | no |

---

# Provenance

- Page: https://acryl.dev/acrylvault/docs/operators/provenance
- Source: https://github.com/acryldev/acrylvault/blob/main/docs/operators/provenance.md
- Project: acrylvault

# Provenance

This repository is an independent implementation. It was written from public specifications, the
libsodium documentation, and the *behaviour* of prior end-to-end-encrypted systems. No source code
from the AGPL-licensed application that inspired parts of the architecture is included, and none
was copied.

## What came from where

| Idea | Where it is standard | What we did differently |
|---|---|---|
| OPAQUE login, `exportKey` as an encryption root | RFC 9807 (July 2025); WhatsApp encrypted backups; Serenity Notes | we authenticate with `sessionKey` and encrypt with `exportKey`, never the reverse |
| HKDF chain with a published derivation trace | Serenity Notes' key derivation trace | resolution by `entryId` instead of array position (ADR-006) |
| Signed, hash-chained event logs with a reducer | transparency logs, certificate logs, crdt audit trails | one engine, three schemas; event hash covers the author block (ADR-005) |
| A signed commitment over several logs | Serenity's member-devices proof | same idea, 32-byte hash, structured signature (ADR-002, ADR-004) |
| E2EE relay with snapshots, clocked updates, rolling proof | `secsync` (Apache-2.0) | kept the contract shape; dropped the CRDT binding and the state-machine dependency (ADR-010) |
| Capability URL with the key in the fragment | general web practice (fragments are not sent to servers) | combined with a per-snapshot key box |
| Vault: wrap a random master key, derive per-secret keys | standard envelope encryption | AAD binds tenant, scope, secret id and version; rollback is detectable |
| Audit log for agent/box events | hash-chained audit trails | separate, smaller implementation (ADR-009) |

## Dependencies

| Package | Licence | Why |
|---|---|---|
| `libsodium-wrappers-sumo` | ISC | AEAD, hashing, signatures, key wrapping |
| `@serenity-kit/opaque` (wraps `opaque-ke`) | MIT (lib: MIT/Apache-2.0) | OPAQUE, RFC 9807 |
| `canonicalize` | MIT | RFC 8785 JSON canonicalization |
| `zod` | MIT | boundary validation |

No AGPL, SSPL or non-commercial dependency appears in the runtime tree. `node:crypto` is part of
Node, not a dependency.

## What we deliberately did not do

- Did not vendor, adapt or transcribe AGPL application code, comments or file structure. The
  module split here follows the *protocol layers* (primitives, secrets, authorization, sync), not
  the prior art's package naming.
- Did not copy test fixtures or test names from that project. The scenario list in
  `docs/testing.md` is written in our vocabulary and tests our invariants.
- Did not copy the OPAQUE examples' flows. Several of them have security bugs (password reset
  overwriting a record before verifying the reset code, weak session ids); the adapter here
  implements the policy described in `docs/threat-model.md` instead.

If you believe something here is too close to another project's expression, open an issue. The
intent is to take ideas, which are free, and not code, which is not.

## Standards referenced

- **RFC 9807** — The OPAQUE Augmented PAKE Protocol
- **RFC 9106** — Argon2 (used for the client-side KSF)
- **RFC 5869** — HKDF
- **RFC 8785** — JSON Canonicalization Scheme
- libsodium documentation — `crypto_aead_xchacha20poly1305_ietf`, `crypto_box`, `crypto_sign`,
  `crypto_generichash`

## Versioning

Wire formats, byte layouts and error codes are protocol. Changing one is a breaking change and
needs: a `version` bump in the relevant transaction or public data, a migration note here, and a
test that the old form is rejected rather than misread.

---

# Testing

- Page: https://acryl.dev/acrylvault/docs/operators/testing
- Source: https://github.com/acryldev/acrylvault/blob/main/docs/operators/testing.md
- Project: acrylvault

# Testing

```
npm test           # vitest, 7 files, 91 tests, ~4 s
npm run typecheck  # tsc --noEmit, strict
npm run check      # both
```

Argon2id at the default preset costs about a second per registration or login, which is why the
suite is serial (`fileParallelism: false`). Everything else is milliseconds.

## What each file proves

| File | Tests | Invariants |
|---|---|---|
| `tests/crypto.test.ts` | 19 | base64url round-trip, 32-char ids, BLAKE2b-256, order-independent hashing, HKDF matches an independent implementation, kdf sensitivity to context and salt, AEAD tamper on ciphertext/nonce/aad, signature domain and payload binding |
| `tests/opaque.test.ts` | 8 | registration → login, stable `exportKey`, fresh session key, wrong password returns `null`, dummy record for unknown users, single-use login attempt, pinned-key rejection, session credential window and tampering |
| `tests/keyring.test.ts` | 20 | device binding, main-device envelope, workspace box round-trip plus the four field checks, snapshot box, trace replay, sibling resolution, vault wrap/unwrap, secret AAD and version rollback, recovery, device wrapper |
| `tests/chain.test.ts` | 20 | create/add/remove device, device proof required, non-device author rejected, main device protected, reorder detected, tamper detected, version ceiling, `statePerEvent`, invitation → accept, role self-elevation refused, expiry, non-admin rejected, last admin/member guards, no-op role, share devices |
| `tests/proof.test.ts` | 8 | hash/signature verification, changed user-chain hash, future version, version regression, non-advancing clock, malformed input never throws |
| `tests/relay.test.ts` | 9 | snapshot then live update across two clients, delta load, clock gap refused, outdated parent refused, missing updates refused, rotation refuses the old generation and accepts the new one, non-member refused, swapped ciphertext detected, cross-document move detected |
| `tests/audit.test.ts` | 7 | well-formed log, hash chaining, reorder, tampered payload, swapped author, author allow-list, truncated prefix |

## The adversarial cases matter more than the happy path

A protocol test suite that only covers "two clients sync" tells you nothing. These are the ones
that caught real bugs during development:

1. **Relay re-entrancy.** A snapshot broadcast to its own author caused a reload loop, because the
   subscriber set was mutated while being iterated. Fixed by iterating a copy *and* by ignoring
   your own snapshot.
2. **Aliased clock table.** The snapshot message held a reference to the client's live `clocks`
   object; the next update mutated the signed public data of a stored message, and verification
   failed on reload. Fixed by copying (`{...clocks}`) at message construction.
3. **Server clock accounting.** Off-by-one between "count of accepted updates" and "next clock".
   Caught by the two-client update test.
4. **Encryption key binding.** A share device's encryption key signed by a different device is
   accepted by a naive check. The test asserts `E505`.

## What is not covered yet

- **Property-based tests** for `resolveState` and trace replay (determinism, no key collisions).
- **Fuzzing** of the zod boundaries (`applyEvent`, `parseUpdate`, `parseSnapshot`).
- **Cross-implementation vectors.** A golden file of (input → bytes) would let a second
  implementation be checked directly. This is the single highest-value addition before external
  review.
- **Browser and React Native builds.** `node:crypto` HKDF is the only Node-only call; a browser
  port swaps it for WebCrypto and must re-run `tests/crypto.test.ts` against the new path.
- **Timing and load.** Argon2 cost on low-end phones; relay throughput with many small updates.
- **Key compromise drills.** What an operator actually does when the OPRF seed leaks.

## Adding a case

1. Prefer the `tests/fixture.ts` barrel: `import { ... } from "./fixture.js"`. If a test needs to
   reach into server storage, that is a smell — use the public API.
2. Assert the **error code**, not the message: `expect(codeOf(fn)).toBe("E405")`.
3. For anything protocol-shaped, add the negative case in the same test (tamper one field, expect a
   specific code). A positive-only test is a regression waiting to happen.
4. If a test fails intermittently, it is a protocol bug or a missing copy. Do not retry it.

## Before this is production

- [ ] External review of `crypto.ts`, `keyring.ts` and `relay/format.ts` (the protocol surface).
- [ ] Golden vectors checked in, generated from the reference vectors above.
- [ ] Property tests for the reducers and the trace.
- [ ] A second implementation of the two byte layouts, to prove the page in `docs/protocol.md` is
      sufficient.
- [ ] A load test on the relay with signature verification enabled.
- [ ] A documented drill: back up and restore the OPAQUE server setup without invalidating every
      registration record.

---

# Threat model

- Page: https://acryl.dev/acrylvault/docs/operators/threat-model
- Source: https://github.com/acryldev/acrylvault/blob/main/docs/operators/threat-model.md
- Project: acrylvault

# Threat model

Write the claim before the code. This page is that claim, plus the price of each tier.

## Tiers

| Tier | Attacker capability | What this design gives | What it does not give |
|---|---|---|---|
| **A** | steals database backups or object storage | nothing decryptable: no password verifier, no plaintext, no unwrapped key | metadata: who, when, how much, how many |
| **B** | honest-but-curious operator: runs the servers, reads the DB and logs, serves authentic client code | ciphertext and metadata only | — |
| **C** | malicious operator: can also serve modified client JavaScript | **nothing**; it can steal the password at login | requires signed/reproducible builds, SRI, CSP, transparency |
| **D** | operator controls the hypervisor | **nothing** in VM memory | requires confidential computing (SEV-SNP/TDX) |

Marketing may claim A and B. Claiming C or D without the corresponding engineering is a lie.

## What is protected, and from whom

| Asset | A | B | C | D |
|---|---|---|---|---|
| password | ✔ never sent, never stored | ✔ | ✘ code can read it | ✘ |
| `exportKey`, master key, DEKs | ✔ | ✔ | ✘ | ✘ |
| workspace / snapshot keys | ✔ | ✔ | ✘ | ✘ |
| document and secret content | ✔ | ✔ | ✘ | ✘ in RAM |
| membership and device history | ✔ verifiable | ✔ | ✘ | ✘ |
| metadata (sizes, times, ids) | ✘ | ✘ | ✘ | ✘ |

## Assumptions we rely on

1. **The client is authentic.** Everything above tier C depends on the code that runs. Native
   builds, pinned bundles, CSP without inline script, subresource integrity.
2. **libsodium and `opaque-ke` are correct.** We do not implement primitives; the PAKE is a
   dependency with a public audit. If that assumption breaks, this library breaks.
3. **The server eventually stores what it is given.** It may withhold, replay or delete, but it
   cannot forge: every message is signed and every snapshot is chained.
4. **Users choose passphrases with entropy.** The KSF (Argon2id, 64 MiB, t=3) buys ~1 s per guess
   on a laptop. It does not turn `hunter2` into a key.

## Attacks that are in scope, and the answer

| Attack | Answer |
|---|---|
| stolen DB, offline guessing on the record | record is not a password verifier; without the OPRF seed there is nothing to guess against |
| stolen DB **and** the OPRF seed | each guess costs one Argon2id; weak passwords fall, strong ones do not |
| account enumeration | dummy OPAQUE response for unknown users |
| server substitutes its own OPAQUE setup | server static public key is pinned in the client |
| server swaps a key box | domain byte, version, `workspaceId`, `workspaceKeyId`, `documentId`, `snapshotId` checked after decryption |
| server relocates a message to another document/snapshot/clock | public data is both the AEAD AAD and inside the signature |
| server replays an old snapshot or update | rolling `parentSnapshotProof` + per-writer clocks + monotonic proof clocks |
| server forks a document | a client that has seen both branches detects mismatched proof chains |
| server drops a share link's key box | snapshot creation requires the box set to equal the document's share devices |
| removed member keeps writing | writes under a rotated key generation are refused (`E802`) |
| member self-elevates via an invitation | the invitation signature covers role, workspace, expiry and id |
| replayed presence message | counter inside the ciphertext, strictly increasing |
| tampered audit log | hash chain over signed records |

## Attacks that are out of scope

- **Client compromise**: XSS, a malicious extension, a keylogger, prompt injection that reaches a
  tool with filesystem access. Keep keys in a module the render path cannot import.
- **Phishing**: OPAQUE removes password *disclosure* to an honest-but-compromised server; it does
  not stop a lookalike site.
- **Traffic analysis**: message sizes and timings are visible. Pad if that matters.
- **Server-side search**: impossible by construction. Plan the product around it.
- **Post-quantum**: the OPRF and key exchange are classical.
- **Rollback of the whole account**: a server that restores an older *consistent* state is only
  detectable if clients persist a higher proof clock somewhere they trust.

## Operational rules that follow

1. The OPAQUE server setup goes in a KMS/HSM-backed secret. It is the one string whose leak makes
   offline guessing possible.
2. `serverLoginState` lives ≤ 10 s, single use, never logged.
3. Session keys are encrypted at rest and deleted on logout, because the server needs them and
   therefore can be stolen with them.
4. Never log a password, an `exportKey`, a session key, a registration record or a raw protocol
   message.
5. Rate-limit `startLogin` and `startRegistration` per IP *and* per account. Registration leaks
   account existence by design; limit it harder.
6. Pin the server static key in the build and fail closed. Rotating it is a migration, not a
   config change.

## Review checklist before claiming anything publicly

- [ ] The claim names a tier.
- [ ] The client build is reproducible, and the update mechanism is signed.
- [ ] No key crosses a boundary that renders model- or user-supplied HTML.
- [ ] A database dump of `users`, `vaults`, `secrets`, `sessions`, `snapshots`, `updates` contains
      no plaintext and no unwrapped key (there is a test for this shape).
- [ ] Loss of password + loss of recovery key is communicated before signup.
- [ ] Incident response for the OPRF seed exists (re-registration of every user).

---

# Vault server (spec 001, phases P1 and P2)

- Page: https://acryl.dev/acrylvault/docs/operators/vault-server
- Source: https://github.com/acryldev/acrylvault/blob/main/docs/operators/vault-server.md
- Project: acrylvault

# Vault server (spec 001, phases P1 and P2)

A password server that the Bitwarden apps work with ("self-hosted, server URL"). It stores ciphertext only.
It runs on your own machine or server with no account anywhere, or as a box on webboxes.ai: the same package
either way. The published package is `acrylvault` (MIT).

For the product workflow, including the web client, the one-command installer and the agent MCP
server, start with the [user guide](user-guide.md) and run `npx acrylvault up`. The pages below
describe the server routes and files in detail.

## Run it yourself

Nothing here needs webboxes.ai (owner decision 2026-12-04: one package, the same server, and anyone can run
it).

### Install

```sh
npx acrylvault --help          # or: npm install -g acrylvault
```

The vault server is in the package from 0.2.0. To run from source instead: `git clone
https://github.com/acryldev/acrylvault && cd acrylvault && npm ci && npm run build`, then `node dist/cli.js`
in place of `acrylvault` below.

### A certificate the apps accept

The Bitwarden apps and the Bitwarden CLI refuse a plain `http://` server URL, even on localhost. Either put
any TLS reverse proxy in front of the server, or let the server do TLS itself with `--tls-cert` and
`--tls-key`. For a machine you control, a self-signed certificate for `localhost` is enough:

```sh
printf '[req]\ndistinguished_name=dn\nx509_extensions=v3\n[dn]\n[v3]\nsubjectAltName=DNS:localhost,IP:127.0.0.1\n' > vault-cert.cnf
openssl req -x509 -newkey rsa:2048 -nodes -days 825 -config vault-cert.cnf \
  -keyout vault-key.pem -out vault-cert.pem -subj "/CN=localhost"
```

The config file is what carries the subject alternative name, which current clients require; `-addext` does the
same on OpenSSL 3 only.

The certificates are trusted where each client looks, and only there:

| Client | How it trusts the certificate |
|---|---|
| our client and the Bitwarden CLI (Node) | `NODE_EXTRA_CA_CERTS=$PWD/vault-cert.pem` |
| the desktop app and the browser extension, macOS | `sudo security add-trusted-cert -d -r trustRoot -k /Library/Keychains/System.keychain vault-cert.pem` |
| the desktop app and the browser extension, Windows | `certutil -addstore -user Root vault-cert.pem` |
| the desktop app and the browser extension, Linux | `sudo cp vault-cert.pem /usr/local/share/ca-certificates/vault-dev.crt && sudo update-ca-certificates`; Chrome reads the NSS store, so also `certutil -d sql:$HOME/.pki/nssdb -A -t "C,," -n vault-dev -i vault-cert.pem` (package `libnss3-tools`) |

A self-signed certificate is for a machine you own. Do not add it to the trust store of a machine you share,
and do not use it for a server others reach: there, use a certificate from a real authority.

### Create the account, start the server

```sh
acrylvault serve --port 8087 --data ./vault-data --tls-cert vault-cert.pem --tls-key vault-key.pem --verbose

# in a second terminal, while the server runs:
ACRYLMICROVMTS_PASSWORD='a long passphrase' acrylvault register --server https://localhost:8087 --email you@example.com
```

`register` takes the master password from `ACRYLMICROVMTS_PASSWORD` or the first line of its stdin, never from
an argument. Registration stays open until you pass `--no-registration`, which is what you want once your own
accounts exist. `--verbose` logs one line per request (method, path, status; never bodies or headers).

### Point the apps at it

- **The Bitwarden CLI**: `bw config server https://localhost:8087`, then `bw login you@example.com`. With a
  self-signed certificate, start it as `NODE_EXTRA_CA_CERTS=$PWD/vault-cert.pem bw login you@example.com`.
- **The browser extension and the desktop app**: on the sign-in screen open the environment (region) setting,
  choose **self-hosted**, and enter the server URL. Then log in with the account's email and master password.
  The account can also be created from the app while registration is open.

The apps sync, and read, create, change and delete items and folders. What they cannot do is change the master
password (below).

### The files it keeps

Both files sit in `--data`, mode 0600.

| File | Holds | Back it up |
|---|---|---|
| `vault.json` | the accounts (email hash, KDF settings, the wrapped keys, the OPAQUE record), the items and folders exactly as the client encrypted them, and hashes of the refresh tokens | yes |
| `secrets.json` | the password pepper, the token signing key and the OPAQUE server key pair (`opaqueSetup`) | yes, and keep it private: without it nobody can log in, and with it plus `vault.json` an attacker can guess offline |

A file written by P1 is upgraded in place on first start. Back up the two files together, and keep
`secrets.json` out of anything you share: a copy of `vault.json` alone does not allow offline guessing.

### What the operator can see

You run the server; this is what that means.

| Part | What you can see | Why |
|---|---|---|
| Items at rest, from the Bitwarden apps and from our clients | ciphertext, sizes, times | items are encrypted on the device, AES-256-CBC with HMAC-SHA256 under the user key |
| A login from our client | nothing about the password | OPAQUE |
| A login from a Bitwarden app | a hash of a hash of the master password | the apps send a PBKDF2 or Argon2id master password hash and the server keeps only a server-side hash of it; a leaked `vault.json` allows offline guessing, which OPAQUE does not. The pepper in `secrets.json` is outside it, and Argon2id is the default |
| The user key | never in plaintext | one account key, wrapped twice (below), decrypted by the client |
| A credential while an agent uses it | depends on where the broker runs | see spec 001, "Where the broker runs decides the agent guarantee" |

## Two logins, one vault (P2)

One master password, one user key (the key that encrypts items), wrapped twice:

| Wrapping | Under | Opened by |
|---|---|---|
| `key` | the Bitwarden stretched master key (KDF, then HKDF-Expand "enc"/"mac") | the Bitwarden apps and CLI |
| `opaqueKey` | a key HKDF-derived from the OPAQUE export key, which never leaves the client | our client (`loginVault`) |

Both are EncStrings (AES-256-CBC with HMAC-SHA256). The server keeps both and decrypts neither, so an item
written by a Bitwarden app is read by our client and the other way round.

### Our client

```ts
import { createVaultAccount, loginVault } from "acrylvault/vault";

const { serverKey } = await createVaultAccount({ server, email, password }); // pin serverKey
const session = await loginVault({ server, email, password, pinnedServerKey: serverKey });

await session.items();                                        // every item, decrypted
await session.createLogin({ name: "GitHub", username: "me", password: "..." });
await session.changeMasterPassword({ currentPassword, newPassword });
```

### Trust on first use, and pinning it

`GET /identity/opaque/server-key` answers the OPAQUE server public key. `loginVault` fetches it when it is not
given `pinnedServerKey`; that is trust on first use, and the login's safety depends on the key being the right
one. `createVaultAccount` returns the key it saw, and `session.serverKey` repeats it: keep it and pass it as
`pinnedServerKey` from then on. A server that presents another key is then refused instead of asked for the
password.

### The master password changes from our client only

`POST /api/accounts/opaque/password` needs the current master password hash, replaces the hash, the `key`, the
`opaqueRecord`, the `opaqueKey` and the KDF settings, and rotates the security stamp and the refresh tokens.
The user key stays, so no item is re-encrypted. The Bitwarden change routes (`/api/accounts/password`, `/kdf`,
`/key`, `/key-management/rotate-user-account-keys`) answer 400 "Change the master password with the
acrylvault client": changing from another app would leave the OPAQUE login on the old password.

## Endpoints (P1)

| Route | Notes |
|---|---|
| `POST /identity/accounts/prelogin`, `/prelogin/password` | KDF settings (two response shapes: older and current apps); unknown emails get the defaults |
| `POST /identity/accounts/register`, `/api/accounts/register` | client sends hash, wrapped user key, key pair; PBKDF2 at least 600000 iterations, Argon2id at least t=2, m=15 MB |
| `POST /identity/connect/token` | `password` and `refresh_token` grants; access token is an HS256 JWT valid 1 h; refresh token valid 90 days sliding; 10 failures per 15 min per email, then 429 |
| `GET /api/accounts/profile`, `/api/accounts/revision-date`, `GET /api/sync` | account keys, folders, ciphers |
| `POST /api/ciphers`, `PUT/POST /api/ciphers/:id`, `PUT /:id/partial`, `PUT /:id/delete` (trash), `PUT /:id/restore`, `DELETE /:id` (permanent), `GET /:id` | out-of-date updates (`lastKnownRevisionDate`) are refused |
| `GET/POST /api/folders`, `GET/PUT/POST/DELETE /api/folders/:id` | deleting a folder moves its items out of it |
| `POST /api/accounts/key-management/user-key-id`, `/events/collect`, `/api/config`, `/alive` | acknowledged; the server keeps nothing from them |

### The P2 routes

| Route | Notes |
|---|---|
| `GET /identity/opaque/server-key` | the OPAQUE server public key, to pin |
| `POST /identity/opaque/register/start` | stateless OPAQUE registration response; the record is stored by `register` |
| `POST /identity/accounts/register` | also takes `opaque: { registrationRecord, key }`; optional, so P1 accounts and the apps still register |
| `POST /identity/opaque/login/start`, `/login/finish` | OPAQUE login; finish returns the same body as `connect/token` plus `OpaqueKey`. Login states live 60 s in memory and are single use; unknown emails and accounts without OPAQUE get a dummy answer; failures share the password grant's 10-per-15-minutes limit |
| `POST /api/accounts/opaque/password` | change the master password: the rules above |

## Proof

`npm run proof:bw` (`scripts/bw-cli-proof.mjs`) installs `@bitwarden/cli` into a temp folder, starts the built
server over https, registers accounts (Argon2id and PBKDF2) and drives `config server`, `login`, `sync`, folder
create, rename and delete, item create, edit, trash, restore and permanent delete, `logout`, `login` again, and
checks that `vault.json` holds no plaintext. The CLI is a test tool only and is never a dependency.

`npm run proof:two-logins` (`scripts/two-logins-proof.mjs`) proves P2: one vault opened by both logins, an item
written by the Bitwarden client read by our client and the other way round, the password change, and the change
routes refused from the apps.

## How the API was learned (ADR-014)

From Bitwarden's public help pages and the requests the official CLI makes: the CLI was run against a logging
stub and then against this server, and each missing route or response field was added when the client asked
for it (for example the `prelogin/password` response shape, the `MasterPasswordUnlock` and `AccountKeys`
objects in the token response, and the user-key-id call). The CLI's bundled client code was read only to see
which response fields it requires; nothing was copied from it, from Vaultwarden, or from the Bitwarden server
repository.

## Not in P1 or P2

Organizations and sharing (P4), two-step login, Send, attachments, push, emergency access, the web vault, and
changing the master password from a Bitwarden app. The browser extension and the desktop app have not been run
against the server yet; see the open points in spec 001.

---

# Spec 001: The user-owned vault

- Page: https://acryl.dev/acrylvault/docs/specs/001-user-owned-vault
- Source: https://github.com/acryldev/acrylvault/blob/main/docs/specs/001-user-owned-vault.md
- Project: acrylvault

# Spec 001: The user-owned vault

Owner request 2026-12-03: the encrypted workspace becomes also a password server that the Bitwarden apps work with, and an agent broker that lets an agent use an API key, secret or access token without ever seeing it. It is owned by the user: we, the company that runs webboxes.ai, cannot read it.

Owner decisions 2026-12-03: we write the Bitwarden-compatible API ourselves, and the project stays MIT (ADR-014). We take Infisical agent-vault's design and, where it helps, its MIT code with its notice.

## What exists today (main, ef3d6f5)

- OPAQUE login (RFC 9807, `@serenity-kit/opaque`): the server learns no password, hash or verifier.
- A keyring with wrapped keys, signed chains, an encrypted relay and capability links.
- A vault in the keyring (ADR-012) that stores ciphertexts only.
- An agent broker at grade G2 (`docs/operators/agent-broker.md`). It covers signed short-lived agent tokens and service rules (host, method, path). It injects the credential, redacts it from answers and writes a signed audit trail.

## What we add

1. **The Bitwarden server API.** The official Bitwarden apps, browser extension and CLI connect to it with "self-hosted, server URL". They log in, sync, and create, change or delete items and folders.
2. **Agent credentials as vault items.** An API key, secret or access token is stored like any other item. It carries the broker's service rules: which hosts, methods and paths may use it, and for which agent.
3. **An agent-vault-style surface.** An HTTP credential proxy and a CLI that agents such as Claude Code use. The agent gets a placeholder and an agent token, never the value.

## The guarantee, stated exactly

"We cannot read it" has to hold where it is claimed, and nowhere else.

| Part | What the operator (we) can see | Why |
|---|---|---|
| Items at rest (Bitwarden and our own clients) | Ciphertext, sizes, times | Items are encrypted on the user's device. Bitwarden's format is AES-256-CBC with HMAC-SHA256 under the user key. |
| Login from our own clients | Nothing about the password | OPAQUE |
| Login from Bitwarden clients | A hash of a hash of the master password | Bitwarden clients do not speak OPAQUE. They send a PBKDF2 or Argon2id "master password hash", and we store only a server-side hash of it. If the database leaked, this allows offline guessing; OPAQUE does not. Mitigations: Argon2id by default, a strong KDF minimum, and a server pepper kept outside the database. |
| The user key | Never in plaintext | One account key, wrapped twice: once under the OPAQUE export key, once under the Bitwarden stretched master key. Both logins open the same vault. |
| A credential while an agent uses it | Depends on where the broker runs (below) | To inject a value, something must decrypt it. |

Where the broker runs decides the agent guarantee:

- **On the user's device** (laptop, their own server): full guarantee. The value is decrypted only there, and our servers relay ciphertext.
- **Inside the user's box or microVM on our hosts**: the user's client unseals the credential for one session. The box holds it only in memory, and we never store the unsealing key. But the host operator controls the hypervisor. Without confidential-computing hardware (AMD SEV-SNP, Intel TDX), a running box's memory is protected by our policy and audit, not by mathematics. z370n's CPU has neither. The product text must say exactly this, and it must not say "cannot" for this case.
- **G3 where the upstream allows it**: the broker asks for a short-lived scoped token (GitHub App, cloud STS, OIDC). A leaked session then holds only that.
- **G4 later**: the broker in an attested enclave. Then "cannot" holds on our hosts too.

## Licence (ADR-014)

- **Vaultwarden is AGPL-3.0.** We copy none of its code, and the people who implement the API do not read its source. We work from Bitwarden's public help pages and the official clients' observable requests.
- **The Bitwarden server repository** is partly under the Bitwarden License, which is source-available, not open source. It is treated like Vaultwarden: not copied.
- **Bitwarden clients (GPL-3.0)** are used only as test tools against our server. They are never bundled.
- **Infisical agent-vault** is MIT outside its `ee/` folders. Code we take from it keeps its copyright line in `NOTICE.md`. `ee/` is never used.
- "Bitwarden" is their trademark. We say "works with the Bitwarden apps" and never use their name or logo as ours.

This is an engineering reading of the licences, not legal advice. Before a public launch, a lawyer confirms it.

## Phases

1. **P1: Bitwarden core.** Prelogin and KDF settings, register, token (password grant, refresh), sync, items, folders, account keys. Done when the official Bitwarden CLI (`bw config server`, `bw login`, `bw sync`, item create, edit and delete), the browser extension and the desktop app all work against it. This is covered by an automated test that drives the real CLI.
2. **P2: Two logins, one vault.** The account key wrapped under both OPAQUE and the Bitwarden master key. An item written from a Bitwarden client is read by our client, and the other way round.
3. **P3: Agent credentials.** The item type and its rules. The broker reads them from the vault. A device-local broker and CLI on agent-vault's model, and proof with Claude Code calling an API through it without the value in its context, logs or files.
4. **P4: Sharing.** Organizations and collections on Bitwarden's model, mapped to our signed workspace chains. Attachments.
5. **P5: In a box.** The broker inside a webboxes.ai box with per-session unsealing, and the honest wording from the table above.
6. **Later:** two-step login, emergency access, Send, mobile push (Bitwarden's mobile push goes through a relay at bitwarden.com, which needs an installation id; off by default), and G4.

## Owner decisions 2026-12-04

- **Where things run.** The vault runs as a webboxes.ai box and only ever holds ciphertext. The broker that hands credentials to a person's agents runs on their own device, where the full guarantee holds. The broker inside a box (P5) comes later, with the honest wording of the table above.
- **Q2, answered: both, and fully independent.** webboxes.ai offers the vault as a service, and because the project is open source anyone can run the same vault on their own machine or server without webboxes.ai: one package, the same server, nothing that only works on webboxes.ai. "It is OSS, so it has to give benefit to all."
- **Q1, answered: after P1-P3, sharing (P4) first, then two-step login, then mobile push.**

## Status

- **P1 core: done (`3a98c56`, the merge of `vault-p1`; the work is `f1a1860`).** The official CLI drives it end
  to end (`scripts/bw-cli-proof.mjs`); see `docs/operators/vault-server.md`. Open from the P1 criterion: the browser
  extension and the desktop app have not been run against the server, and the web-vault registration flow
  (`register/send-verification-email`, `register/finish`), which the apps may use instead of the legacy register
  route, is not implemented.

- **P2 two logins, one vault: done (`6b5e908`, the merge of `vault-p2`; the work is `9f33619`).**
  `createVaultAccount` / `loginVault` (`src/vault/client.ts`), the OPAQUE endpoints and `opaqueKey` on the
  server, and the master password change from our client only. Proof: `scripts/two-logins-proof.mjs`; see
  `docs/operators/vault-server.md`. Open: an account made in P1 has no OPAQUE half and one cannot be added from an
  authenticated client yet (it needs an authenticated `opaque/register/start` plus a record write); `VaultSession`
  keeps one access token (1 h) and does not use its refresh token, so a long session has to log in again; and the
  two apps above are still to be run against both logins.

## Open questions for the owner

- **Q3** Pricing and limits, if any.

---

# Spec 002: Bitwarden-compatible vault and agent credential broker

- Page: https://acryl.dev/acrylvault/docs/specs/002-broker-vault-bitwarden
- Source: https://github.com/acryldev/acrylvault/blob/main/docs/specs/002-broker-vault-bitwarden.md
- Project: acrylvault

# Spec 002: Bitwarden-compatible vault and agent credential broker

Date: 2026-12-20. Owner request: try acrylvault as an alternative way for agents to use secrets,
beside the existing secret files, with a Bitwarden-compatible vault the owner edits in the standard
Bitwarden clients and a broker that lets agents use a credential without ever holding it.

Names used as compatibility targets only: the Bitwarden protocol and the Vaultwarden compatibility
target. No Bitwarden or Vaultwarden code is copied; the Bitwarden CLI is a test tool only.

## Goal

The owner sees, adds and edits secrets in a standard Bitwarden client (browser extension, desktop
app, or `bw` CLI) against our server. Agents never receive a raw credential. An agent asks the
broker to make one HTTP call with a placeholder; the broker verifies the agent's short-lived signed
token, enforces that agent's service scope (host, port, method, path), injects the real credential
from the vault, redacts it from the answer, and appends a signed audit record. The vault server
never receives plaintext items or the master password.

## Decision: Option 1, our Bitwarden-compatible server plus the broker in acrylvault

### Options compared

| | Option 1: acrylvault speaks the Bitwarden client API subset itself | Option 2: run Vaultwarden as the store and read it from our broker |
|---|---|---|
| Existing base | The repository already implements phases P1 and P2 in `src/vault/`: identity/prelogin, register, token login and refresh, sync, ciphers, folders, OPAQUE login, two master-password logins for one vault, file storage, and a Bitwarden CLI proof (`scripts/bw-cli-proof.mjs`). | A separate server binary and database must be installed, configured, run and upgraded on z370n; it is a compatibility target, not code in this repository. |
| Effort for this slice | Add the broker enrollment field (the user key wrapped for the broker), the broker service with persistent state and policy, the vault-to-broker credential store, tests, and the `bw` CLI login proof on z370n. One language, one package, one test suite. | Provision and supervise Vaultwarden on 127.0.0.1, including TLS or a reverse proxy for Bitwarden clients, its database and backups. Then implement a Bitwarden client login/sync/decryption path in the broker: either hold the owner's master password (a full-vault secret in a second place) or create a service account, organizations/collections sharing and RSA-wrapped organization keys. Much more moving protocol surface. |
| Security: who reads what | Bitwarden clients encrypt items client-side under the user key, exactly as today. The server stores ciphertext, password hashes and wrapped keys. The broker gets the user key only through a broker-sealed envelope (`brokerKey`) created by our client; the broker private key lives only in broker state (0600). The vault server and a stolen `vault.json` alone still see no plaintext. | Vaultwarden keeps the same client-side encryption. The broker still needs a usable key: storing the owner's master password gives the broker full-vault access and puts the password on the broker host; a service account with a shared collection needs organization-key code and setup. Two services (vaultwarden and broker) widen the attack and upgrade surface. |
| Upgrades | One npm package and repository; the existing vault and broker tests and the `bw` proof run with every change; storage files are ours and versioned with the package. | Independent Vaultwarden releases, database migrations, admin token, TLS certificates and service configs must be tracked and upgraded separately from the broker. |
| Agent path | The broker reads the vault file (or its in-process store) directly through one typed store interface and decrypts only the requested item during a request. No extra network hop or second API dialect. | The broker must call Vaultwarden over HTTP, keep its login/refresh session or sync loop alive, and translate Bitwarden sync/cipher payloads and organization keys before it can apply its own policy. More failure modes for the same guarantee. |
| Compatibility | P1/P2 routes are already proven with the Bitwarden CLI; browser extension and desktop app still need running against the server (they are the same self-hosted server URL flow). Our protocol subset can grow with tested routes. | Mature standard-client compatibility and organizations out of the box, which is exactly why it is the compatibility reference for this work. |

**Recommended and chosen: Option 1.** It builds directly on the P1/P2 server and client that already
exist here, keeps one package and one storage model, and gives the broker a simple, auditable key
path. The broker addition is small: wrap the existing user key for the broker at enrollment, and let
the broker read encrypted ciphers from the vault and decrypt an item only while a request is in
flight. Option 2 adds a second service and still requires the broker to become a Bitwarden client
with a usable key, for no security gain in this single-host z370n slice.

## How the broker gets a usable key without breaking client-side encryption

The Bitwarden clients encrypt every item under a random 64-byte user key, wrapped for the owner by
the Bitwarden master key (and by the OPAQUE export key for our client, P2). The server never sees the
user key or the master password.

For the broker we add one optional field to the account record: `brokerKey`. At enrollment our
Bitwarden-compatible client generates a broker key pair on the broker host (or receives the broker
public key) and wraps the existing user key with the broker public key. `brokerKey` is stored beside
`key` and `opaqueKey`; the vault server treats it as an opaque string and cannot open it. The broker
private key is kept only in the broker state directory, never in `vault.json`.

The owner still uses any standard Bitwarden client: login, sync, add, edit and delete items are the
existing P1/P2 routes and the items remain encrypted client-side with the same user key. The broker
reads the vault's encrypted ciphers, unwraps the user key from `brokerKey` with its private key,
and decrypts only the item named by the service rule at request time. It never writes plaintext into
the vault, the audit log, its state files or the agent's response. Changing the master password in
our client keeps the same user key (P2), so the broker envelope stays valid. A future user-key
rotation re-wraps `brokerKey`; a broker enrollment can be revoked by removing that field.

The trade-off is stated plainly: the broker holds the user key, so it can decrypt the enrolled
account's vault items while it runs. Its policy and agent tokens narrow what agents can ask it to
do, not what the broker process could read. Future organization/collection sharing (P4) can narrow
this to a broker account and a single collection if needed.

## Broker design for slice 1

### Services and scopes per agent

Scopes are signed into each agent's token and checked against a deny-by-default service policy
before the vault is opened:

- Each service rule names exact hosts, an optional port list, allowed methods, allowed path
  prefixes, a vault secret name, a required secret scope, the header to inject (for example
  `authorization` with prefix `Bearer `), and a placeholder (`__coolify_token__`).
- Each agent has a short-lived token minted by the orchestrator with `agentId`, `vaultId`, the
  `services` that agent may use, and `issuedAt`/`expiresAt`. There is no long-lived agent token;
  expiry is the revocation lever.
- Slice 1 has one service rule, `coolify-read`: host `192.168.178.33`, port `[8000]`, method
  `GET` only, path prefix `/api/v1/applications`, secret item `coolify-api-token`, secret scope
  `coolify/z370n`, injected as `authorization: Bearer <value>`. An agent token scoped to
  `coolify-read` can make the read call. Any other host, port, method (including any `PATCH`), path
  or token scope is refused with a stable code and a readable reason, and the refusal is audited.

### Authentication and HTTP service

- The broker is its own loopback HTTP service (`127.0.0.1` only; binding any other host is refused),
  started as the z370n user, no root. Its agent endpoint is `POST /v1/call` with JSON
  `{ agentToken, url, method, headers?, body? }`; it uses the library's `AgentBroker.handle`.
- Agent authentication is the signed token in `agentToken`; verification uses the orchestrator
  public key from broker state. The token is minted outside the agent process by the orchestrator
  (`mintAgentToken`); a one-page how-to shows the agent call shape.
- Successful responses are JSON `{ ok: true, status, headers, body, decision }`; refusals use a
  non-2xx status and JSON `{ ok: false, code, message }` with no secret material. The broker
  disables upstream redirects, enforces the body size limit, and strips credential headers from
  responses.

### Persistent storage

- **Vault data** stays in the existing vault server data directory: `vault.json` holds accounts
  (including the optional `brokerKey` envelope), ciphers and folders as ciphertext; `secrets.json`
  holds the pepper, token signing key and OPAQUE keys. Both 0600, directory 0700. The vault server
  stays the only writer of `vault.json`; standard Bitwarden clients edit items through it.
- **Broker state** lives in a separate directory (0700, files 0600):
  - `keys.json`: broker encryption key pair, orchestrator signing key pair (public key verifies
    agent tokens), audit signing key pair. Generated once by a broker init command.
  - `policy.json`: service rules (no credentials).
  - `audit.jsonl`: one signed audit event per line, hash-chained across restarts. The broker loads
    and verifies the chain at startup, appends with `secret.used` or `secret.denied`, and never
    records bodies or credentials. Offline verification uses `verifyAuditLog` (a CLI verify
    command reads the file and reports the chain status).
- The broker never copies the raw credential into vault data or broker state. The Coolify token is
  read from its existing z370n file during import, encrypted client-side into the vault as the
  `coolify-api-token` item, and exists in plaintext only in the importer and broker process memory
  for the request.

### Real Coolify path for slice 1

On z370n, as the z370n user and bound to 127.0.0.1 only:

1. Start the vault server and create a vault account with our client, enrolling the broker key.
2. Import the Coolify token from `~/.secure-upload/coolify/coolify.json` into a login item named
   `coolify-api-token` with scope `coolify/z370n`; never print it, never copy it to the Mac or any
   other agent.
3. Start the broker with policy `coolify-read` and mint a short-lived token for one agent.
4. The agent calls `GET /api/v1/applications` through `POST /v1/call` with only the token and a
   placeholder; the broker injects the Coolify credential and returns the applications list. The
   agent never sees the credential.
5. The same agent attempts `PATCH /api/v1/applications/...` through the broker; it is refused with
   `E903` and a readable reason before the vault is opened.
6. Both decisions are in `audit.jsonl`; verify the chain offline with the broker's audit public key.

The slice 1 proof runs the services for the proof and stops them; no root, no LAN or public port,
and nothing touches the owner's real `~/.acryl`.

## Threat model limits, in plain words

- **Who can read a credential:** the vault server and a stolen `vault.json`/`secrets.json` see
  ciphertext and password verifiers, not item plaintext. The broker host and anyone who can read
  broker state files, broker process memory, or the vault data together with the broker private
  key can recover the enrolled account's items while the broker runs. The owner's master password
  is never stored. Standard Bitwarden clients encrypt items on the owner's device; the broker
  obtains the user key only through the broker-sealed envelope.
- **What the agent gets:** a short-lived token scoped to named services, a placeholder and the
  broker's redacted response. The agent cannot read the raw credential from its environment, files
  or audit log. It can still abuse any endpoint it is allowed to call (the broker is G2, not an
  upstream-issued short-lived token or attested enclave), and a stolen token works until it
  expires within its scope.
- **What the broker does not protect:** a compromised broker host or root on z370n, a malicious
  client, or a credential echoed by an upstream beyond the broker's redaction are outside the
  guarantee. The audit log is tamper-evident but lives on the broker host; an attacker who controls
  that host and its keys can rewrite it, so copy it off-host if it must resist the host operator.
- **Environment:** the vault server and broker bind 127.0.0.1 only and run as the z370n user, no
  root. `~/.secure-upload` files stay where they are; the experiment is an alternative next to
  them, not a migration. z370n was compromised once, so no LAN or public listener is opened.
- **Bitwarden compatibility:** the Bitwarden protocol subset in P1/P2 is proven with the `bw` CLI;
  the browser extension and desktop app are still to be run against this server. The server does
  not implement Bitwarden organizations, attachments, two-step login, Send, emergency access or
  the web vault in this slice.

## Verification

- Unit and integration tests for policy scope (host, port, method, path), token scope/expiry,
  injection and redaction, readable refusals, audit chain including denials, persistent broker
  state and restart, vault broker-key enrollment/decryption, and an item edited in the vault being
  read by the broker on the next call.
- `bw` CLI login, sync and item add/edit proof against our vault server on z370n (TLS loopback),
  plus the real Coolify GET and refused PATCH through the broker, and offline audit verification.
- One-page agent how-to in `docs/` describing the broker URL, token, placeholders, the Coolify read
  call and the refused write call.

## Slice 2 ledger: live on z370n (2026-12-20)

### Live

- **Services:** `acrylvault-vault.service` and `acrylvault-broker.service` are enabled
  systemd user units on z370n, running as the z370n user with `Restart=on-failure`, `RestartSec=3`
  and `UMask=0077`. The vault listens on `127.0.0.1:18443` with TLS and `--no-registration`; the
  broker listens on `127.0.0.1:14322`. Both were killed with SIGKILL and restarted automatically.
  Code is deployed at `/home/z370n/.local/opt/acrylvault` (built from main `8631cb7`); state is
  `/home/z370n/.local/share/acrylvault-broker` (0700, files 0600).
- **Owner access over Tailscale:** `https://z370n.tailca6d47.ts.net:8443` proxies to
  `https+insecure://localhost:18443` through `tailscale serve --bg --https=8443`, configured once
  by the owner; no operator grant and no funnel. The certificate is Let's Encrypt for
  `z370n.tailca6d47.ts.net`, valid to 2027-03-20. From the Mac over the tailnet, `/api/alive`
  returns HTTP 200 with TLS verify code 0; LAN `192.168.178.33:8443` and public
  `213.47.80.26:8443` refuse connections, public DNS has no record, and the only 8443 listener is
  on the tailscale interface. `bw` CLI 2026.11.2 over this URL passed config, login, sync and
  logout in a throwaway data directory and synced 32 items. The browser extension and desktop app
  have not been driven against it yet.
- **Vault items:** 32 total (the existing `coolify-api-token` plus 31 imported items). Scopes:
  `coolify/z370n` 1, `llmproviders/deepseek` 2, `gitlab` 2, `github` 1, `supabase` 1,
  `supabase-multitenancy` 8, `supabase-multitenant` 7, `resend` 4, `telegram` 6. Sources are
  `~/.secure-upload/{llmproviders/deepseek,gitlab,github,supabase*,resend,telegram}`; the original
  files remain in place as fallback. Every item has `broker_scope`; 7 same-scope duplicate values
  are noted as aliases on the retained item. Broker store resolution was verified for several
  imported items and wrong-scope lookup is refused with `E906`. The owner master password stays in
  a 0600 file on z370n and is never read by the broker.
- **Broker-scoped worker call:** agent `all0e/topbar-timing` received a short-lived token scoped
  to `coolify-read` and read `GET /api/v1/applications/p8kw48ksccos00k8w0ck80o4/envs` through
  `POST /v1/call` (HTTP 200, 58 env entries, placeholder replaced, no authorization header
  returned). The worker mapped `SB_URL=NEXT_PUBLIC_SUPABASE_URL` and
  `SB_ANON=NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY` and ran `topbar-timing.mjs` with exit 0.
  The offline audit chain verifies with 4 events (2 from slice 1 and 2 worker calls).

### Next

- Run the Bitwarden browser extension and desktop app against the tailnet URL and confirm login,
  sync and item editing there; the CLI and TLS path are verified, the graphical clients are not.
- Add broker policy service rules for the imported scopes only when a worker needs one;
  `policy.json` still has only `coolify-read`. Consider a narrower per-application Coolify read
  scope; it needs service selection to handle more than one rule on the same host (currently the
  first host match wins).
- Back up vault and broker state and copy the audit log off-host if it must resist the host
  operator; a user-key rotation must re-wrap `brokerKey`, and P4 organizations/collections could
  narrow the broker to one collection later.
- Keep master password changes in our client; Bitwarden apps still cannot change it here. The
  server still does not implement organizations, attachments, two-step login, Send, emergency
  access or the web vault.

## Slice 3 design: the product web client, one-command install and agent MCP (2026-12-20)

Owner direction: a person who never read docs succeeds. The URL is the product, not an operator
page; a fresh server offers "Create your vault"; existing accounts offer a one-time-code
"Set your master password" flow; the web client is zero-knowledge and Bitwarden-compatible; agents
get a real management page and an MCP server; install and uninstall are one command each.

### Web client at the vault URL

- The vault server serves a small static SPA at `/` (built from `web/` into `dist/web` and included
  in the npm package). It has no operator text, no server flags and no prototype footer. The first
  screen is sign in; on a fresh server it is "Create your vault" with a one-time setup code; on a
  migrated legacy account it is "Set your master password" with the same code.
- **Zero-knowledge crypto in the browser:** Bitwarden's formats are implemented in `web/src/crypto.ts`
  using WebCrypto and `@noble/hashes`: PBKDF2-SHA256 and Argon2id master keys, HKDF-Expand
  `enc`/`mac` stretched keys, type-2 EncStrings (AES-256-CBC + HMAC-SHA256), RSA-2048 account and
  broker keys, and OPAQUE via `@serenity-kit/opaque` for new accounts and password changes. Items
  and folders are decrypted and encrypted only in the tab. The server receives ciphertext, wrapped
  keys and the Bitwarden authentication hash, never the master password or plaintext items.
- **Screens:** Items (search, list, add/edit/delete, copy username/password/website, folders,
  broker scope), Agents (connected agents with scopes in plain words, last use, revoke; pending
  access requests with approve/deny; "Connect an agent" two-click flow that returns a scoped token
  once and a copyable one-line agent command; agent how-to), Activity (signed audit log as
  readable rows, for example "agent all0e/topbar-timing read Coolify" with time and details, plus
  chain verification status), Settings (change master password, "Use with Bitwarden" with server
  URL, copy button and three illustrated steps, encrypted backup download and decrypted item export
  as JSON/CSV). Desktop 1440 and phone 390 layouts, light and dark themes.
- **Master password change:** re-wraps the existing user key under the new master password and
  updates both the Bitwarden key and OPAQUE registration; items stay intact (Bitwarden's own
  password-change semantics) and Bitwarden apps log in with the new password. The web client signs
  out for a fresh sign-in. The existing current-password check is enforced by the server.
- **Setup and claim state:** `<vault-data>/setup.json` (0600) holds either `create` (fresh server)
  or `claim` (existing account) with a SHA-256 hash of a one-time high-entropy setup code, and for
  `claim` the existing user key wrapped under a key derived from the setup code (using the
  existing `brokerKey` envelope to recover the user key during migration, never the old master
  password). Routes: `GET /api/setup` (state only), `POST /api/setup/create`,
  `POST /api/setup/claim/start`, `POST /api/setup/claim`. A successful claim rotates the security
  stamp, invalidates the code, deletes any configured legacy master-password file, and leaves the
  32 existing items and broker enrollment unchanged. A fresh create accepts the browser-generated
  account material, wraps the new user key for the broker public key, and stores the account.
  Registration stays closed outside setup.
- **Web admin API (same-origin, vault Bearer token):** `GET/POST /api/admin/agents`,
  `POST /api/admin/agents/:id/revoke`, `POST /api/admin/requests/:id/approve|deny`,
  `GET /api/admin/activity`, `GET /api/admin/backup`. Admin endpoints read/write broker state under
  the configured broker state directory; the vault server and broker run as the same z370n user.
  The encrypted backup bundle contains the vault and broker state files (ciphertext plus keys and
  audit) and no plaintext items; item export is built and downloaded in the browser only.

### Agents, requests and MCP

- Broker state gains `agents.json` (0600, written by the vault server admin API, read fresh by the
  broker on every request): agent id, vault id, allowed service ids, SHA-256 of the issued token,
  createdAt, expiresAt (30 days for UI-created agents), revokedAt. Broker token verification keeps
  the signed-token checks; for a registered agent it also requires the token hash to match, the
  agent not revoked, and uses the record's service list as the effective scopes, so revoking or
  approving a service takes effect on the next call without restart. Unknown/legacy CLI tokens
  keep the existing stateless behavior.
- `POST /v1/request` (agent Bearer token) records a pending request file under
  `<broker-state>/requests/` and appends a signed `access.requested` audit event. Pending requests
  appear on Agents; approve adds the service to the agent record, deny marks it denied. The broker
  exposes `GET /v1/services` with the agent's effective services and plain-language descriptions.
  Existing `POST /v1/call` is unchanged.
- **MCP server:** `acrylvault mcp` is a stdio JSON-RPC MCP server using
  `ACRYL_BROKER_URL` (default `http://127.0.0.1:14322`) and `ACRYL_AGENT_TOKEN`. Tools:
  `list_services` (id, plain description, base URL, allowed methods/paths/placeholder),
  `call_service` (serviceId, path, method/headers/body; calls the broker `/v1/call`), and
  `request_access` (serviceId, reason; calls `/v1/request`). The Connect-agent result shows one
  line containing the broker URL, token and `npx acrylvault mcp`. The Agents page links to the
  broker how-to (MCP command, curl call shape, placeholder rule, refusal example).

### One-command install and uninstall

- `npx acrylvault up [--home DIR] [--instance NAME] [--policy FILE] [--vault-port N]
  [--broker-port N]` installs the two user services (systemd --user on Linux; launchd user agents
  on macOS), creates vault and broker state under the home (default `~/.local/share/acrylvault`,
  layout `<home>/vault` and `<home>/broker`), picks free loopback ports, sets TLS (Tailscale cert
  plus `tailscale serve` when available and allowed, otherwise a generated local HTTPS cert for
  localhost/127.0.0.1), writes `config.json`, and prints the URL and one-time setup code. A fresh
  home starts in `create` setup mode; an existing vault with a broker-enrolled account starts in
  `claim` setup mode. `--policy` copies a broker policy for fresh installs; without it the policy
  has no service rules.
- `npx acrylvault uninstall [--home DIR] [--instance NAME] [--keep-data]` stops and removes
  the installed user services and, unless `--keep-data`, removes the home state. `--instance`
  namespaces unit names so proofs can run beside the live z370n services.
- **Existing z370n migration (only after report and go-ahead):** adopt
  `/home/z370n/.local/share/acrylvault-broker` as `--home`, keep ports 18443/14322 and the
  owner-run Tailscale serve URL `https://z370n.tailca6d47.ts.net:8443`, generate a `claim` setup
  code using the broker key, hand it to the owner, and let the server delete
  `/home/z370n/.secure-upload/acryl-broker/vault-master-password` when the claim succeeds.

### Docs, screenshots and proof

- Short user guide `docs/operators/user-guide.md` and README/docs links, with real screenshots under
  `docs/assets/vault/` covering every screen at desktop 1440 and phone 390, light and dark.
- Proof on z370n in a fresh throwaway home with an isolated service instance and free ports:
  install with the packed package via `npx`, Playwright walk from "Create your vault" through the
  first saved item, `bw` CLI sync seeing that item, Connect an agent and one agent call through the
  broker/MCP, timing each phase; screenshots of every screen; uninstall cleans the throwaway
  services. The live z370n vault, its 32 items and its current services stay untouched until the
  report is accepted.

## Slice 3 ledger: live on z370n (2026-12-20)

- **Web client live:** main `ddd2a40` (code `e5c41be`, docs `ddd2a40`) is deployed under
  `/home/z370n/.local/share/acrylvault-broker/app` and served at
  `https://z370n.tailca6d47.ts.net:8443` (Tailscale serve unchanged, Let's Encrypt certificate
  validated, root and assets return 200, `/api/setup` returns `state: claim` for
  `owner@z370n.local`). The vault and broker units run loopback only on `127.0.0.1:18443` and
  `127.0.0.1:14322`; the 32 existing items decrypt through the new server, broker health is ok,
  and the audit verifies with 4 events.
- **Setup and claim:** setup codes are 30-minute, one-time codes stored only as a hash in
  `vault/setup.json`; the claim envelope holds the existing user key wrapped under the setup code,
  recovered through `brokerKey`. The live claim was prepared with the legacy master-password file
  listed for deletion on success. The code itself is handed over privately and is not recorded in
  this ledger or any state log. The owner claimed the vault on 2026-12-20 at 22:2x CET and sees all
  32 items; the server deleted the legacy master-password file, `vault/setup.json` is absent,
  `/api/setup` returns `state: login`, and `POST /api/setup/claim/start` answers 403 "Setup is not
  open." No owner password was requested or used for this verification.
- **Backup:** before any live change, the whole state directory was copied to
  `/home/z370n/_testfield/acrylvault-live-state-backup-2026-12-20` (0700, contents 0700/0600)
  and restored in a throwaway instance with the new code: all 32 items decrypted and the broker
  resolved `coolify-api-token`. After the owner claimed and saw all 32 items, post-claim checks
  passed (legacy password file gone, setup closed, broker still resolves `coolify-api-token`,
  broker health ok, audit verifies 4 events, both services active and loopback only, Tailscale
  serve unchanged); the backup was then deleted and is gone.
- **Proof on z370n:** fresh throwaway home with instance `s3proof`, ports 28123/28124 and a
  synthetic echo policy/upstream. `npx <packed tarball> acrylvault up` took 3.3s; Playwright
  created the vault in 6.2s, saved the first item in 0.3s, the official Bitwarden CLI synced both
  items in 5.0s, and MCP calls through the broker completed in 0.4s (total about 27.3s including
  screenshot setup and extra demo items). The walk also covered Connect an agent, a refused
  out-of-scope call, an MCP access request approved on Agents, signed Activity rows, a real
  encrypted backup download, and 38 screenshots at desktop 1440 and phone 390 in light and dark.
  `npx acrylvault uninstall --instance s3proof` removed the units, home and ports; live state
  stayed untouched. `npm run check` passes 189 tests.
- **UI copy fixes:** item rows show distinct Copy username (user icon) and Copy password (key
  icon) buttons with tooltips and aria-labels; the Agents subtitle reads "What each agent can use.
  Revoke takes effect at once."; screenshots and the user guide were refreshed. The user guide is
  `docs/operators/user-guide.md`, with all screenshots under `docs/assets/vault/`.
- **Next:** the owner has claimed the live vault and logged in; checking the Bitwarden browser
  extension with the server URL remains the next compatibility check. If a future claim code
  expires, rerunning `npx acrylvault up` on the same home generates a fresh 30-minute code.
  Broader agent rules for imported scopes and an off-host audit/backup policy remain future work;
  there is no policy editor in the web client yet.

---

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

---

# Spec 004 (planned, not started): agent secrets server Blend

- Page: https://acryl.dev/acrylvault/docs/specs/004-agent-secrets-server-plan
- Source: https://github.com/acryldev/acrylvault/blob/main/docs/specs/004-agent-secrets-server-plan.md
- Project: acrylvault

# Spec 004 (planned, not started): agent secrets server Blend

Status: planned, not started. Date recorded: 2026-12-21. Owner ticket, not for build now.

## Idea

A future ACRYL Blend built on `acrylvault`: an agent-facing secrets server where an agent can extend
its interface, declare services and manage who may use which key, while the secret contents stay
cryptographically unreadable to the agent by design.

## Shape to explore when started

- The Blend owns the agent-facing control plane: service catalog, scopes, access requests, approvals,
  audit views and UI extensions an agent can add.
- `acrylvault` keeps the zero-knowledge core: master-password vault, broker keys, credential
  resolution and the microVM boundary. An agent can call allowed scopes through the broker, never read
  plaintext keys or the vault's encryption keys.
- An owner key held only by the person (browser or hardware-backed passkey) authorizes scope changes
  and key imports; the agent's own key can manage interface and policy metadata without unwrapping
  secret material.
- Separate from the desktop app's built-in broker switch: this is a Blend product for hosted or team
  use, with its own threat model and audit before any build.

## Not in this ticket

No implementation, no API schema, no release. Start a full spec only when the owner asks.
