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
