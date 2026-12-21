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
