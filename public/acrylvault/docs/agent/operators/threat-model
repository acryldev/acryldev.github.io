# Threat model

- Page: https://acryl.dev/acrylvault/docs/operators/threat-model
- Source: https://github.com/acryldev/acrylvault/blob/main/docs/operators/threat-model.md
- Project: acrylvault

# Threat model

Write the claim before the code. This page is that claim, plus the price of each tier.

## Tiers

| Tier | Attacker capability | What this design gives | What it does not give |
|---|---|---|---|
| **A** | steals database backups or object storage | nothing decryptable: no plaintext, no unwrapped key; the password verifier is a peppered scrypt hash, useless for offline guessing without the server pepper | metadata: who, when, how much, how many |
| **B** | honest-but-curious operator: runs the servers, reads the DB and logs, serves authentic client code | ciphertext and metadata only | — |
| **C** | malicious operator: can also serve modified client JavaScript | **nothing**; it can steal the password at login | requires signed/reproducible builds, SRI, CSP, transparency |
| **D** | operator controls the hypervisor | **nothing** in VM memory | requires confidential computing (SEV-SNP/TDX) |

Marketing may claim A and B. Claiming C or D without the corresponding engineering is a lie.

## What is protected, and from whom

| Asset | A | B | C | D |
|---|---|---|---|---|
| password | ✔ never sent; only a peppered verifier of the client login hash is stored | ✔ | ✘ code can read it | ✘ |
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
| stolen DB, offline guessing on the record | `passwordVerifier` is `scrypt(salt, HMAC-SHA256(pepper, masterPasswordHash))`; the random 32-byte pepper lives in `secrets.json` (0600), not in the DB, so a stolen database alone cannot test password guesses against the verifier |
| stolen DB **and** server secrets (`pepper`, OPAQUE setup) | the attacker can test guesses against the verifier: each guess costs one HMAC and one scrypt (N=32768, r=8, p=1), plus the web client's OPAQUE Argon2id when attacking that flow; weak passwords fall, strong ones do not |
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
