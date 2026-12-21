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
