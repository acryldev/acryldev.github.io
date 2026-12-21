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
