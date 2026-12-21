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
