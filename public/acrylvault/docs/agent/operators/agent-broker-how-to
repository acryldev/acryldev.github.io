# Agent how-to: calling Coolify through the credential broker

- Page: https://acryl.dev/acrylvault/docs/operators/agent-broker-how-to
- Source: https://github.com/acryldev/acrylvault/blob/main/docs/operators/agent-broker-how-to.md
- Project: acrylvault

# Agent how-to: calling Coolify through the credential broker

The broker lets an agent make one allowed HTTP call without ever holding the
Coolify token. You need an agent token and the broker's loopback address. The
token is not the Coolify credential; never paste the credential into a command,
a file or a message.

## Easiest path: the Agents page and MCP

In the vault web client open **Agents**, select **Connect an agent**, name it and
tick its scopes, then copy the one-line command (shown once). It sets the broker
URL and token and starts the MCP server:

```sh
ACRYL_BROKER_URL='http://127.0.0.1:14322' ACRYL_AGENT_TOKEN='<agent token>' npx acrylvault mcp
```

The MCP server offers:

- `list_services`: the agent's allowed services, with plain descriptions, base
  URLs, allowed methods and paths.
- `call_service`: `serviceId`, `path`, and optional `method`, `headers`, `body`.
  The broker injects the real credential and returns the upstream response.
- `request_access`: ask the owner for another scope (`serviceId`, optional
  `reason`). The request appears on the Agents page; approving it adds the scope
  on the next call. Revoking the agent on that page stops its token immediately.

The same page links to this guide. The rest of this page shows the raw HTTP shape
for agents that do not use MCP.

## What you receive

- Broker URL: `http://127.0.0.1:14322`
- An agent token scoped to `coolify-read` (short-lived; ask the orchestrator for
  a new one when it expires).
- This scope allows only `GET` on `http://192.168.178.33:8000/api/v1/applications`
  (and paths under it). Any other host, port, method or path is refused.

## Make the read call

Post one JSON request to `/v1/call`. Put the token in `agentToken`; the broker
adds the real `authorization` header. You may send the placeholder
`__coolify_token__` in `headers`, or omit the header; the broker replaces it,
never returns it, and redacts it if Coolify echoes it.

```sh
curl -sS http://127.0.0.1:14322/v1/call \
  -H 'content-type: application/json' \
  -d "$(jq -n --arg token "$AGENT_VAULT_TOKEN" '{
    agentToken: $token,
    url: "http://192.168.178.33:8000/api/v1/applications",
    method: "GET",
    headers: { accept: "application/json", authorization: "__coolify_token__" }
  }')"
```

A successful response is JSON:

```json
{
  "ok": true,
  "status": 200,
  "headers": { "content-type": "application/json" },
  "body": "[Coolify's response text]",
  "decision": {
    "allowed": true,
    "serviceId": "coolify-read",
    "agentId": "z370n/agent-one",
    "host": "192.168.178.33",
    "method": "GET",
    "path": "/api/v1/applications",
    "injected": true,
    "auditHash": "..."
  }
}
```

The `body` is Coolify's text (JSON encoded as a string by the broker wrapper).
The real token is never present in the response, headers or decision.

## A refused call

For a write attempt, the same token is refused before the vault is opened:

```sh
curl -sS http://127.0.0.1:14322/v1/call \
  -H 'content-type: application/json' \
  -d "$(jq -n --arg token "$AGENT_VAULT_TOKEN" '{
    agentToken: $token,
    url: "http://192.168.178.33:8000/api/v1/applications/00000000-0000-0000-0000-000000000000",
    method: "PATCH",
    body: "{}"
  }')"
```

The broker answers HTTP 403 with a readable reason:

```json
{
  "ok": false,
  "code": "E903",
  "message": "PATCH is not allowed for coolify-read"
}
```

Both the allowed read and the refused write are appended to the broker's signed
audit log (`audit.jsonl` in the broker state directory). The orchestrator can
verify the chain offline with `acrylvault broker verify-audit --state DIR`.

## What you must not do

- Do not look for the real Coolify token in your environment, files or the
  response; it is not there.
- Do not put the real token in `headers` or `body`. Use the placeholder or omit
  the header.
- Do not try other hosts, ports, paths or methods; they are refused and audited.
- Treat the agent token like a short password for this one scope. If it leaks,
  it expires; ask for a new one rather than sharing it.

## The owner's side (for context)

The owner edits the login item named `coolify-api-token` in a standard Bitwarden
client connected to the vault server. The broker reads the updated ciphertext on
the next call. The vault item carries a custom field `broker_scope` with value
`coolify/z370n`. The vault server never sees the plaintext item or the Coolify
token; the broker holds it only in memory for the request.
