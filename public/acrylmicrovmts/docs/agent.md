# acrylmicrovmts documentation

All 11 pages of the acrylmicrovmts documentation as one plain markdown document, in reading order.
Read online: https://acryl.dev/acrylmicrovmts/docs
This document: https://acryl.dev/acrylmicrovmts/docs/agent
Source: https://github.com/acryldev/acrylmicrovmts
One page at a time: https://acryl.dev/acrylmicrovmts/docs/agent/<page>  (the same address with .md also works)

## Pages

- acrylmicrovmts docs (docs/README.md): https://acryl.dev/acrylmicrovmts/docs/agent/_overview.md
- Project README (README.md): https://acryl.dev/acrylmicrovmts/docs/agent/readme.md
- Architecture (docs/operators/architecture.md): https://acryl.dev/acrylmicrovmts/docs/agent/operators/architecture.md
- Decisions (docs/operators/decisions.md): https://acryl.dev/acrylmicrovmts/docs/agent/operators/decisions.md
- Key hierarchy (docs/operators/key-hierarchy.md): https://acryl.dev/acrylmicrovmts/docs/agent/operators/key-hierarchy.md
- MicroVMs: how the core plugs into a box (docs/operators/microvms.md): https://acryl.dev/acrylmicrovmts/docs/agent/operators/microvms.md
- Protocol (docs/operators/protocol.md): https://acryl.dev/acrylmicrovmts/docs/agent/operators/protocol.md
- Provenance (docs/operators/provenance.md): https://acryl.dev/acrylmicrovmts/docs/agent/operators/provenance.md
- Testing (docs/operators/testing.md): https://acryl.dev/acrylmicrovmts/docs/agent/operators/testing.md
- Threat model (docs/operators/threat-model.md): https://acryl.dev/acrylmicrovmts/docs/agent/operators/threat-model.md
- Spec 001: user-owned vault (docs/specs/001-user-owned-vault.md): https://acryl.dev/acrylmicrovmts/docs/agent/specs/001-user-owned-vault.md

---

# acrylmicrovmts docs

- Page: https://acryl.dev/acrylmicrovmts/docs
- Source: https://github.com/acryldev/acrylmicrovmts/blob/main/docs/README.md
- Project: acrylmicrovmts

# acrylmicrovmts docs

acrylmicrovmts is the TypeScript secure microVM layer and its crypto core. The vault server, broker, web client, desktop app and their guides moved to [acrylvault](https://github.com/acryldev/acrylvault).

## MicroVMs

- [MicroVM API](https://github.com/acryldev/acrylmicrovmts/tree/main/src/microvms.ts): `createEnvironment`, `MicrovmRuntime`, `SecureEnvironment` (`start`, `run`, `snapshot`, `restoreSnapshot`, `stop`, `destroy`).
- Runtime and platform support: [acrylmicrovm](https://github.com/acryldev/acrylmicrovm).

## Crypto core

- [Architecture](operators/architecture.md)
- [Key hierarchy](operators/key-hierarchy.md)
- [Protocol](operators/protocol.md)
- [Threat model](operators/threat-model.md)
- [Decisions](operators/decisions.md)
- [Testing](operators/testing.md)
- [Provenance](operators/provenance.md)

## Related projects

- [acrylvault](https://github.com/acryldev/acrylvault): the all-in-one secrets server and secrets broker for agents, built on this package.

---

# Project README

- Page: https://acryl.dev/acrylmicrovmts/docs/readme
- Source: https://github.com/acryldev/acrylmicrovmts/blob/main/README.md
- Project: acrylmicrovmts

# acrylmicrovmts

**Secure microVMs in TypeScript, with the crypto primitives microVMs need.** Create an isolated environment in a few lines, run commands inside it, snapshot it and destroy it.

The vault, broker, web client, MCP server and desktop app that used to live here moved to [acrylvault](https://github.com/acryldev/acrylvault). This package stays the TypeScript microVM layer and its crypto core.

## Quick start

From the command line, nothing to install first:

```sh
npx acrylmicrovmts run alpine -- uname -r   # start a microVM, run a command, destroy it
npx acrylmicrovmts shell alpine             # an interactive shell inside a microVM
npx acrylmicrovmts doctor                   # can this computer run microVMs? plain words and next step
```

From TypeScript, install the package:

```sh
npm install acrylmicrovmts
```

```ts
import { createEnvironment } from "acrylmicrovmts/microvms";

const env = await createEnvironment({ image: "alpine:latest", memoryMib: 512 });
try {
  await env.start();
  const result = await env.run("uname", ["-r"]);
  console.log(result.stdout.trim()); // the guest kernel, for example 6.12.87
  await env.snapshot("clean");
} finally {
  await env.destroy();
}
```

Or keep one runtime and create several environments from it:

```ts
import { MicrovmRuntime } from "acrylmicrovmts/microvms";

const runtime = new MicrovmRuntime({ homeDir: "./microvms" });
const env = await runtime.create({ image: "python:slim", name: "scratch" });
await env.start();
const result = await env.run("python", ["-c", "print('hello from a box')"]);
await env.destroy();
await runtime.shutdown();
```

The API: `createEnvironment(options)` and `MicrovmRuntime.create(options)` return a `SecureEnvironment` with **create** (the call itself), **start**, **run**, **snapshot**, **restoreSnapshot**, **stop** and **destroy**. Options cover `image` or `rootfsPath`, CPUs and memory, host volumes, loopback-published ports, network policy, entrypoint, command and environment variables.

The runtime underneath is [acrylmicrovm](https://github.com/acryldev/acrylmicrovm), a normal dependency of this package. It needs macOS Apple Silicon (Hypervisor.framework) or Linux with `/dev/kvm`; Windows runs through WSL2 with KVM. Each box has its own kernel and is isolated from the host by the hypervisor and the sandboxed helper.

## Crypto primitives

The root export, `import { ... } from "acrylmicrovmts"`, carries the end-to-end encryption core the microVM projects use:

- OPAQUE asymmetric password login (RFC 9807) using `@serenity-kit/opaque`.
- Argon2id key derivation and HKDF/SHA-256 helpers using `@noble/hashes`.
- libsodium sealed boxes, X25519 key exchange and Ed25519 signatures.
- Device keyrings with envelopes and key boxes, derivation-trace key management, signed chains and audit logs, capability shares and invitations.
- An encrypted relay transport and the account service pieces around it.

The same core powers [acrylvault](https://github.com/acryldev/acrylvault), the all-in-one secrets server and broker. Server installs, agent brokers, desktop app and Bitwarden compatibility live there.

## Development

```sh
npm install
npm run build
npm run test
npm run typecheck
```

Node.js 20 or newer. `npm run check` runs the prompt check, typecheck, tests and build. The microVM API lives in `src/microvms.ts`; crypto primitives in `src/crypto.ts`, `src/opaque.ts`, `src/keyring.ts`, `src/chain.ts`, `src/audit.ts`. The crypto documentation is in [docs/README.md](docs/README.md).

MIT licence. See [LICENSE](LICENSE).

---

# Architecture

- Page: https://acryl.dev/acrylmicrovmts/docs/operators/architecture
- Source: https://github.com/acryldev/acrylmicrovmts/blob/main/docs/operators/architecture.md
- Project: acrylmicrovmts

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

---

# Key hierarchy

- Page: https://acryl.dev/acrylmicrovmts/docs/operators/key-hierarchy
- Source: https://github.com/acryldev/acrylmicrovmts/blob/main/docs/operators/key-hierarchy.md
- Project: acrylmicrovmts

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

- Page: https://acryl.dev/acrylmicrovmts/docs/operators/microvms
- Source: https://github.com/acryldev/acrylmicrovmts/blob/main/docs/operators/microvms.md
- Project: acrylmicrovmts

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

- Page: https://acryl.dev/acrylmicrovmts/docs/operators/protocol
- Source: https://github.com/acryldev/acrylmicrovmts/blob/main/docs/operators/protocol.md
- Project: acrylmicrovmts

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

---

# Testing

- Page: https://acryl.dev/acrylmicrovmts/docs/operators/testing
- Source: https://github.com/acryldev/acrylmicrovmts/blob/main/docs/operators/testing.md
- Project: acrylmicrovmts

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

- Page: https://acryl.dev/acrylmicrovmts/docs/operators/threat-model
- Source: https://github.com/acryldev/acrylmicrovmts/blob/main/docs/operators/threat-model.md
- Project: acrylmicrovmts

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

# Spec 001: user-owned vault

- Page: https://acryl.dev/acrylmicrovmts/docs/specs/001-user-owned-vault
- Source: https://github.com/acryldev/acrylmicrovmts/blob/main/docs/specs/001-user-owned-vault.md
- Project: acrylmicrovmts

# Spec 001: user-owned vault

Moved to acrylvault: https://github.com/acryldev/acrylvault/blob/main/docs/specs/001-user-owned-vault.md
