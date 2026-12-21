# Decisions

- Page: https://acryl.dev/acrylmicrovmts/docs/operators/decisions
- Source: https://github.com/acryldev/acrylmicrovmts/blob/main/docs/operators/decisions.md
- Project: acrylmicrovmts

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
