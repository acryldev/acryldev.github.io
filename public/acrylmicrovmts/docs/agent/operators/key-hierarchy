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
