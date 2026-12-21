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
