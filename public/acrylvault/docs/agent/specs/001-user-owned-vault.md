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
