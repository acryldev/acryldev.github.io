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
