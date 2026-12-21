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
