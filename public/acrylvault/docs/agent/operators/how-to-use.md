# How to use it

- Page: https://acryl.dev/acrylvault/docs/operators/how-to-use
- Source: https://github.com/acryldev/acrylvault/blob/main/docs/operators/how-to-use.md
- Project: acrylvault

# How to use it

Everything below is runnable. The three `examples/` scripts are the same code with printing instead
of prose, and `npm run check` proves the whole thing still holds together.

## Install

```sh
npm install            # Node 20+
npm test               # 106 tests
npm run build          # dist/ + .d.ts

npm run demo           # two people, one document, a rotation, a tampering server
npm run demo:vault     # a model key the operator cannot read
npm run demo:microvm   # secrets in a box, snapshot lineage, agent audit log
```

The core entry (`acrylvault`) has no Node-only imports and runs in a browser. The
WebSocket transport lives in a second entry (`acrylvault/ws`) because it needs `ws` and
`node:http`.

## 1. An account

```ts
import {
  InMemoryControlPlane, createAccount, loginAccount,
  serverCreateSetup, serverGetPublicKey,
} from "acrylvault";

const serverSetup = await serverCreateSetup();          // keep this in a KMS
const pinnedServerKey = await serverGetPublicKey(serverSetup); // compile into the client

const server = new InMemoryControlPlane({ serverSetup });

const alice = await createAccount({
  server,
  username: "alice@example.com",
  password: "correct horse battery staple",
  pinnedServerKey,
});
// alice.exportKey is the only long-lived secret the client holds. The server never saw it.

const session = await loginAccount({ server, account: alice, pinnedServerKey });
// session.authorization is the per-request credential; recompute it per request in a real client.
```

`createAccount` / `loginAccount` are the client half. On the server you call the same OPAQUE
functions through `InMemoryControlPlane` (or your own implementation of the small `AuthServer`
interface).

**Do not skip pinning.** `pinnedServerKey` is compared on registration *and* login; a mismatch
throws `E601`. Without it, a server that swapped its OPAQUE setup could capture the password.

## 2. A workspace, an invitation, a proof

```ts
import {
  createWorkspaceChain, addInvitation, acceptInvitation, createMemberDevicesProof,
} from "acrylvault";

const workspaceId = generateId();
const aliceSigner = { publicKey: alice.signer.publicKey, privateKey: alice.signer.privateKey };

server.appendWorkspaceEvent({
  workspaceId,
  event: createWorkspaceChain({ signer: aliceSigner, workspaceId }),
});

const state = server.workspaceState(workspaceId);
const invitation = addInvitation({
  signers: [aliceSigner],
  prevEventHash: state.eventHash,
  workspaceId,
  role: "EDITOR",
  expiresAt: new Date(Date.now() + 86_400_000),
  invitationId: generateId(),
});
server.appendWorkspaceEvent({ workspaceId, event: invitation.event });

// Deliver the seed out of band. `sealInvitationSeed` wraps it to the invitee's exportKey:
const sealed = sealInvitationSeed({
  invitationSigningKeyPairSeed: invitation.invitationSigningKeyPairSeed,
  inviteeExportKey: bob.exportKey,
  workspaceId,
  invitationId: invitation.invitationId,
});

// Invitee side:
const seed = openInvitationSeed({ sealed, inviteeExportKey: bob.exportKey });
const accept = acceptInvitation({
  signer: { publicKey: bob.signer.publicKey, privateKey: bob.signer.privateKey },
  prevEventHash: server.workspaceState(workspaceId).eventHash,
  invitationId: invitation.invitationId,
  workspaceId,
  role: "EDITOR",
  expiresAt: /* from the invitation */ invite.expiresAt,
  invitationSigningPublicKey: invite.invitationSigningPublicKey,
  invitationSigningKeyPairSeed: seed,
});
server.appendWorkspaceEvent({ workspaceId, event: accept });
```

The proof joins the logs:

```ts
const proofData = {
  clock: 1,
  workspaceChainHash: server.workspaceState(workspaceId).eventHash,
  userChainHashes: {
    [alice.userId]: resolveUserChainState({ events: server.userChain(alice.username).events }).currentState.eventHash,
    [bob.userId]:   resolveUserChainState({ events: server.userChain(bob.username).events }).currentState.eventHash,
  },
};
server.putMemberDevicesProof({
  workspaceId,
  data: proofData,
  proof: createMemberDevicesProof({ data: proofData, signer: aliceSigner }),
  authorPublicKey: alice.signer.publicKey,
});
```

## 3. A document

Keys first: one workspace key per device, then a snapshot key derived from it.

```ts
import { buildTrace, createAndEncryptWorkspaceKeyForDevice, deriveKeysFromKeyDerivationTrace } from "acrylvault";

const workspaceKey = createAndEncryptWorkspaceKeyForDevice({
  workspaceId,
  workspaceKeyId,
  receiverEncryptionPublicKey: alice.mainDevice.encryptionPublicKey,
  senderEncryptionPrivateKey: alice.mainDevice.encryptionPrivateKey,
});

const { key: snapshotKey, trace } = buildTrace({
  workspaceKeyId,
  workspaceKey: workspaceKey.workspaceKey,
  steps: [{ context: "snapshot" }],
});

// Any member with the workspace key box can replay the trace and get the same snapshot key.
```

Then the relay:

```ts
const relay = new InMemoryRelayServer({ authorize });
relay.registerDocument({ documentId, workspaceId, workspaceKeyId });

const aliceClient = new SyncClient({
  relay, documentId, workspaceId, workspaceKeyId,
  snapshotKey,
  signer: { publicKey: alice.signer.publicKey, privateKey: alice.signer.privateKey },
  authorization: session.authorization,
  onContent: (content) => apply(content),
});
await aliceClient.load();
await aliceClient.append("Hello.\n");
```

`append` takes an opaque string. A CRDT goes in `onContent` / `append`; the relay does not care.

## 4. The WebSocket transport

```ts
import { startRelayServer } from "acrylvault/ws";   // node side
import { WsRelayPort } from "acrylvault/ws";        // client side too

const handle = await startRelayServer({ relay: serverRelay, port: 8787 });

const port = new WsRelayPort({
  url: handle.url,
  documentId,
  authorization: session.authorization,
});
const client = new SyncClient({ relay: port, /* same options as above */ });
```

`WsRelayPort` reconnects with backoff and reports `connected` through `onStatus`; `SyncClient`
answers that by loading deltas, so a client that slept through a snapshot catches up. Every frame
carries the authorization string; the server decides.

## 5. A capability link

```ts
import { createShareDevice, createShareSnapshotKeyBox, buildShareUrl } from "acrylvault";

const link = createShareDevice({ role: "VIEWER" });

// The link is a virtual device on the document chain.
app.documentChain.push(addShareDocumentDevice({
  signers: [aliceSigner],
  prevEventHash: chainState.eventHash,
  role: "VIEWER",
  device: {
    signingPublicKey: link.shareDevice.signingPublicKey,
    encryptionPublicKey: link.shareDevice.encryptionPublicKey,
    encryptionPublicKeySignature: link.shareDevice.encryptionPublicKeySignature,
  },
}));

// The server stores the token, the role, the encrypted bundle and the session credential.
server.addShareLink({
  token, documentId, workspaceId, role: "VIEWER",
  deviceSigningPublicKey: link.shareDevice.signingPublicKey,
  deviceEncryptionPublicKey: link.shareDevice.encryptionPublicKey,
  ownerEncryptionPublicKey: alice.mainDevice.encryptionPublicKey,
  deviceSecretBoxCiphertext: link.deviceSecretBox.ciphertext,
  deviceSecretBoxNonce: link.deviceSecretBox.nonce,
  websocketSessionKey: `share-${token}`,
});
relay.setShareDevices(documentId, server.shareLinksForDocument(documentId).map((l) => l.deviceSigningPublicKey));

const url = buildShareUrl({
  origin: "https://app.example",
  documentId, token,
  shareDeviceKey: link.shareDeviceKey,   // goes in the fragment, never to the server
});
```

Every snapshot must then carry a box per live share device, or the relay refuses it (`E806`):

```ts
const aliceClient = new SyncClient({
  /* ... */
  shareDeviceBoxes: (snapshotId) =>
    server.shareLinksForDocument(documentId).map((l) =>
      createShareSnapshotKeyBox({
        shareDevice: {
          signingPublicKey: l.deviceSigningPublicKey,
          encryptionPublicKey: l.deviceEncryptionPublicKey,
        },
        ownerDevice: alice.mainDevice,
        documentId,
        snapshotId,
        snapshotKey,
      }),
    ),
});
```

Visitor side:

```ts
const record = server.shareLink(token);
const shareDevice = openShareDevice({
  deviceSecretBox: { ciphertext: record.deviceSecretBoxCiphertext, nonce: record.deviceSecretBoxNonce },
  shareDeviceKey,                       // from the fragment
});
const box = relay.snapshotKeyBoxes(documentId, activeSnapshotId)
  .find((entry) => entry.deviceSigningPublicKey === shareDevice.signingPublicKey);
const visitorKey = openShareSnapshotKeyBox({
  box, shareDevice,
  ownerEncryptionPublicKey: record.ownerEncryptionPublicKey,
  documentId, snapshotId: activeSnapshotId,
});

const visitor = new SyncClient({ /* signer = shareDevice, authorization = record.websocketSessionKey */ });
await visitor.load();
```

Revoke with `server.revokeShareLink(token)` plus `relay.setShareDevices(documentId, [])`. The next
write needs a new snapshot, and the old link's session is gone (`E801`).

## 6. The vault

```ts
import {
  createAccount, loginAccount, createVaultMasterKey, deriveVaultKek, wrapMasterKey,
  unwrapMasterKey, encryptSecret, decryptSecret, createRecoveryKey, createRecoveryLockbox,
} from "acrylvault";

const masterKey = createVaultMasterKey();
const kek = deriveVaultKek(alice.exportKey);
const wrapped = wrapMasterKey({ masterKey, kek });       // store {ciphertext, nonce}

const meta = { tenantId: "t1", scope: "model-key/openai", contentType: "text/plain" };
const sealed = encryptSecret({
  plaintext: "sk-live-…", masterKey, secretId: "secret-openai", version: 1, meta,
});

// Later, on another device:
const next = await loginAccount({ server, account: alice, pinnedServerKey });
const mk = unwrapMasterKey({ box: wrapped, kek: deriveVaultKek(next.exportKey) });
const value = decryptSecret({
  box: sealed, masterKey: mk, secretId: "secret-openai", version: 1, meta,
});
```

A password change is a re-wrap of 32 bytes, not a re-encryption of the data. Recovery is a second
wrapper: `createRecoveryLockbox` / `openRecoveryLockbox`. A server-side password reset cannot
recover the master key, so say so at signup.

## 7. The audit log

```ts
import { appendAuditEvent, verifyAuditLog } from "acrylvault";

const events = [];
let previous;
for (const step of steps) {
  const event = appendAuditEvent({ ...(previous ? { prev: previous } : {}), ...step, signer });
  events.push(event);
  previous = event;
}

verifyAuditLog({ events, allowedAuthors: [operator.signingPublicKey] });
// → { ok: true } or { ok: false, index, reason }
```

Put the current head hash somewhere the tenant trusts if you need "nothing was inserted before
this point".

## 8. Credentials an agent can use but not read

The agent's environment gets a placeholder and a short-lived token; the broker does the rest.

```ts
import {
  AgentBroker, VaultCredentialStore, mintAgentToken, encryptSecret, createVaultMasterKey,
} from "acrylvault";

// 1. the tenant stores the key (ciphertext, as always)
const masterKey = createVaultMasterKey();
const meta = { tenantId: "t1", scope: "provider/anthropic", contentType: "text/plain" };
const sealed = encryptSecret({ plaintext: apiKey, masterKey, secretId: "anthropic", version: 1, meta });
const store = new VaultCredentialStore({
  masterKey,
  records: [{ secretId: "anthropic", version: 1, meta, ciphertext: sealed.ciphertext, nonce: sealed.nonce }],
});

// 2. the orchestrator mints a token for one agent
const { token } = mintAgentToken({
  agentId: "box-8f2a/claude-code",
  vaultId: "t1",
  services: ["anthropic"],
  signer: orchestratorSigner,
  ttlMs: 5 * 60 * 1000,
});

// 3. the broker
const broker = new AgentBroker({
  tokenPublicKey: orchestratorPublicKey,
  auditSigner,
  store,
  policy: {
    services: [{
      id: "anthropic",
      label: "Anthropic messages",
      hosts: ["api.anthropic.com"],
      methods: ["POST"],
      pathPrefixes: ["/v1/messages"],
      secretId: "anthropic",
      secretScope: "provider/anthropic",
      injectHeader: "x-api-key",
      placeholder: "__anthropic_api_key__",
    }],
  },
  fetch: globalThis.fetch,
});

// 4. the agent's request
const response = await broker.handle({
  url: "https://api.anthropic.com/v1/messages",
  method: "POST",
  headers: { "x-api-key": "__anthropic_api_key__" },
  body: JSON.stringify({ model, messages }),
  agentToken: token,
});
```

What the agent's box contains: `ANTHROPIC_API_KEY=__anthropic_api_key__` and the token. What it never
contains: the key, in the environment, on disk, or in a snapshot.

[agent-broker.md](agent-broker.md) covers the policy fields, the four grades of "cannot read", how to
put this behind an existing MITM proxy, and the limits you must not paper over.


## Common tasks

| You want to… | Use |
|---|---|
| check a message is from a member | the relay's `authorize` callback → `control.authorizeDocumentAction` |
| prove what the membership was at time T | `isValidMemberDevicesProof` with the proof and the past proof |
| rotate after removing a member | `relay.rotateWorkspaceKey` + a fresh snapshot key + `rotateKey` |
| give a bot read-only access | a capability link with role `VIEWER` |
| let a visitor edit | role `EDITOR`; the relay allows `write-update` |
| stop a visitor | `revokeShareLink` + `setShareDevices(…, [])` + rotation |
| encrypt box snapshots | a trace step `{ context: "snapshot" }` per box, then AEAD with that key |
| get a browser build | import `acrylvault` (no Node imports) |
| let an agent use a key without holding it | `AgentBroker` + a service rule + a scoped token |

## Gotchas that will bite you

- **A snapshot key is per snapshot.** After taking a snapshot, derive the next one; reusing the key
  is allowed by the code but defeats per-snapshot forward secrecy.
- **Share boxes are not optional** while a link exists. The relay compares the set exactly.
- **Authorization is server-side.** The client only sends a credential; there is no client-side
  `authorize` hook to forget to implement.
- **`append` throws on `E801`**, and retries only the retryable cases (`E802` → snapshot). Do not
  swallow it.
- **Clock tables are copied, never aliased.** If you build your own messages, copy
  `parentSnapshotUpdateClocks`; a later tick must not mutate signed data.
- **`serverLoginState` is single-use and short-lived.** Ten seconds is not a suggestion.
- **The session key is known to the server.** Encrypt it at rest and delete it on logout.

## Where the demo lives

`npm run demo:web` builds the library and starts the control room on
<http://localhost:4173>. The page that ships on the site is a capture of the same page; the
screenshots in the README come from it.

Live: **<https://acryl.dev/acrylvault>** · Explainer:
[`docs/assets/site/how-it-works.mp4`](../assets/site/how-it-works.mp4).

## Next

- [docs/architecture.md](architecture.md) - the module map and why the boundaries are there
- [docs/protocol.md](protocol.md) - byte layouts, AAD, clocks, error registry
- [docs/threat-model.md](threat-model.md) - what the claims mean before you print them
