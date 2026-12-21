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
