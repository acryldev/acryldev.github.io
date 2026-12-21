# Provenance

- Page: https://acryl.dev/acrylmicrovmts/docs/operators/provenance
- Source: https://github.com/acryldev/acrylmicrovmts/blob/main/docs/operators/provenance.md
- Project: acrylmicrovmts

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
