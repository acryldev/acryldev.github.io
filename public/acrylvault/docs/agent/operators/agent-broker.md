# Agent secrets broker

- Page: https://acryl.dev/acrylvault/docs/operators/agent-broker
- Source: https://github.com/acryldev/acrylvault/blob/main/docs/operators/agent-broker.md
- Project: acrylvault

# Agent secrets broker

An agent can **use** a credential without being able to **read** it.

The agent's environment holds a placeholder (`__anthropic_api_key__`) and a short-lived token. The
broker checks the token, resolves the host to a service rule, injects the real credential, forwards
the request, redacts the response, and appends a signed audit record. The credential exists in the
broker process for the duration of one request and nowhere else.

```ts
const response = await broker.handle({
  url: "https://api.anthropic.com/v1/messages",
  method: "POST",
  headers: { "x-api-key": "__anthropic_api_key__" },
  body: JSON.stringify({ model, messages }),
  agentToken,                 // minted by the orchestrator, scoped, short-lived
});
```

Run the demo: `npm run demo:broker`.

---

## Why a broker, and not an env var

An agent that holds a key can be tricked into printing it: prompt injection, a stack trace, a log
line, a `env` in a terminal, a snapshot of its own disk. A placeholder is worth nothing to an
attacker. That is the whole idea.

There are four strengths of "cannot read", and it is worth being precise about which one you are
selling:

| Grade | Mechanism | Cannot read | Cannot exfiltrate | Needs |
|---|---|---|---|---|
| G1 | proxy substitutes the credential | yes | no | broker + placeholder |
| G2 | + agent token, scope, method/path rules, redaction | yes | partly | this module |
| G3 | upstream issues a short-lived scoped token (GitHub App, STS, OIDC) | yes | yes | upstream support |
| G4 | key unsealed only in an attested enclave | yes | yes | TEE |

This module is **G2**. It removes the credential from the agent; it narrows what the agent can do
with it; it does not make an allowed endpoint safe to abuse.

## The three objects

**A stored credential** — a ciphertext plus metadata, exactly the vault record from
`encryptSecret`. The broker is the only component that can decrypt it, and only while a request is
in flight.

**A service rule** — the allow-list entry. Hosts are exact strings; wildcards are rejected at
startup because `*.example.com` is an exfiltration path with extra steps.

```ts
const policy: BrokerPolicy = {
  services: [{
    id: "anthropic",
    label: "Anthropic messages",
    hosts: ["api.anthropic.com"],
    methods: ["POST"],
    pathPrefixes: ["/v1/messages"],
    secretId: "anthropic-api-key",
    secretScope: "provider/anthropic",   // must match the secret's metadata
    injectHeader: "x-api-key",
    injectPrefix: "",                    // e.g. "Bearer " for OpenAI
    placeholder: "__anthropic_api_key__",
    stripResponseHeaders: [],
  }],
};
```

**An agent token** — a signed statement of scope and time:

```ts
const { token } = mintAgentToken({
  agentId: "box-8f2a/claude-code",
  vaultId: "tenant-acryl",
  services: ["anthropic"],
  signer: orchestratorSigner,   // the orchestrator's key, not the agent's
  ttlMs: 5 * 60 * 1000,
});
```

Format: `base64url(payload).signature`, verified with the orchestrator's public key and the
`broker/token` domain. Expiry and scope are inside the signed payload, so neither can be edited.

## Wiring it into a box

```
guest ──► broker (host or sidecar) ──► api.anthropic.com
  env: ANTHROPIC_API_KEY=__anthropic_api_key__
       AGENT_VAULT_TOKEN=<short-lived token>
  egress: only the broker
```

Two properties matter more than the code:

1. **The guest has no other route out.** In ACRYL microVMs egress is a host-side decision, so an
   agent that ignores the proxy settings still cannot reach the internet. In a plain container you
   rely on the agent cooperating with `HTTPS_PROXY`; in a box the network enforces it.
2. **The broker runs outside the guest's trust boundary.** If it shares a machine with the agent,
   an operator (or a kernel bug) is one step from the plaintext. Agent Vault says "separate
   machine"; in our case the broker is on the host, the agent is in the VM, and the stronger
   variant puts the broker in its own VM or under a TEE.

## Wiring it into an existing proxy

`AgentBroker.handle` is a plain async function: give it a URL, method, headers, body and token. A
MITM proxy (agent-vault, `http-mitm-proxy`, Go `goproxy`) can call it per intercepted request and
write the returned bytes back. That makes this module usable as the **policy + vault + audit**
layer behind a proxy you already run, instead of a new proxy to deploy.

## Guarantees, and the limits worth stating

Guaranteed:

- the real credential never appears in the agent's environment, response body, response headers,
  audit records, or the vault dump;
- a host without a rule, a method or path outside the rule, a token without the service, and an
  expired token are refused **before the vault is opened**;
- every allow and every denial is appended to a hash-chained, signed audit log (`verifyAuditLog`);
- the response is redacted even if the upstream echoes the credential back.

Not guaranteed:

- that an allowed endpoint cannot be abused (a token that can create gists can publish data);
- that the operator cannot read the credential at use time — the broker holds plaintext briefly;
- protection from a compromised broker, client, or host;
- any claim stronger than G2 until upstream token exchange (G3) or a TEE (G4) is in place.

Say "the agent cannot reach the key", never "the agent cannot leak".

## Errors

| Code | Meaning |
|---|---|
| `E901` | request denied (bad URL, oversized body) |
| `E902` | host has no service rule |
| `E903` | method or path not allowed for the service |
| `E904` | token invalid, expired, or not scoped for the service |
| `E905` | upstream request failed |
| `E906` | credential unavailable (missing, wrong tenant, wrong scope) |

## Audit

Two event types, both signed with the broker's key:

```
secret.used   { agentId, serviceId, secretId, host, method, path, status }
secret.denied { agentId, code, reason, host, method, path }
```

The chain is verifiable offline and contains no secret material. Export it per tenant and keep it
somewhere the broker cannot rewrite — the value of an audit log is proportionate to where it is
stored.

## Operating notes

- **Token TTL is the revocation lever.** Five minutes for interactive agents, one minute for a
  single tool call. There is no long-lived agent token in this design.
- **One secret per service.** A shared key across five hosts is five reasons not to rotate it.
- **Rotate on use**: bump the secret's `version` in the vault, mint a new ciphertext; old requests
  fail closed (`E906`), and the rollback check in `decryptSecret` rejects an old one.
- **Log decisions, not bodies.** The audit records which endpoint was called, not what was sent.
- **The broker is a high-value target.** It holds plaintext for the duration of a request: keep its
  memory small, its lifetime short, and its dependencies boring.
