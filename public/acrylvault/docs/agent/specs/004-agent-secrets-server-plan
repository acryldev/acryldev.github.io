# Spec 004 (planned, not started): agent secrets server Blend

- Page: https://acryl.dev/acrylvault/docs/specs/004-agent-secrets-server-plan
- Source: https://github.com/acryldev/acrylvault/blob/main/docs/specs/004-agent-secrets-server-plan.md
- Project: acrylvault

# Spec 004 (planned, not started): agent secrets server Blend

Status: planned, not started. Date recorded: 2026-12-21. Owner ticket, not for build now.

## Idea

A future ACRYL Blend built on `acrylvault`: an agent-facing secrets server where an agent can extend
its interface, declare services and manage who may use which key, while the secret contents stay
cryptographically unreadable to the agent by design.

## Shape to explore when started

- The Blend owns the agent-facing control plane: service catalog, scopes, access requests, approvals,
  audit views and UI extensions an agent can add.
- `acrylvault` keeps the zero-knowledge core: master-password vault, broker keys, credential
  resolution and the microVM boundary. An agent can call allowed scopes through the broker, never read
  plaintext keys or the vault's encryption keys.
- An owner key held only by the person (browser or hardware-backed passkey) authorizes scope changes
  and key imports; the agent's own key can manage interface and policy metadata without unwrapping
  secret material.
- Separate from the desktop app's built-in broker switch: this is a Blend product for hosted or team
  use, with its own threat model and audit before any build.

## Not in this ticket

No implementation, no API schema, no release. Start a full spec only when the owner asks.
