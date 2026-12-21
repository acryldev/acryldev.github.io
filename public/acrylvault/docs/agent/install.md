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
