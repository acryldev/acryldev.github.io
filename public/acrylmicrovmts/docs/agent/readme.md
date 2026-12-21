# Project README

- Page: https://acryl.dev/acrylmicrovmts/docs/readme
- Source: https://github.com/acryldev/acrylmicrovmts/blob/main/README.md
- Project: acrylmicrovmts

# acrylmicrovmts

**Secure microVMs in TypeScript, with the crypto primitives microVMs need.** Create an isolated environment in a few lines, run commands inside it, snapshot it and destroy it.

The vault, broker, web client, MCP server and desktop app that used to live here moved to [acrylvault](https://github.com/acryldev/acrylvault). This package stays the TypeScript microVM layer and its crypto core.

## Quick start

From the command line, nothing to install first:

```sh
npx acrylmicrovmts run alpine -- uname -r   # start a microVM, run a command, destroy it
npx acrylmicrovmts shell alpine             # an interactive shell inside a microVM
npx acrylmicrovmts doctor                   # can this computer run microVMs? plain words and next step
```

From TypeScript, install the package:

```sh
npm install acrylmicrovmts
```

```ts
import { createEnvironment } from "acrylmicrovmts/microvms";

const env = await createEnvironment({ image: "alpine:latest", memoryMib: 512 });
try {
  await env.start();
  const result = await env.run("uname", ["-r"]);
  console.log(result.stdout.trim()); // the guest kernel, for example 6.12.87
  await env.snapshot("clean");
} finally {
  await env.destroy();
}
```

Or keep one runtime and create several environments from it:

```ts
import { MicrovmRuntime } from "acrylmicrovmts/microvms";

const runtime = new MicrovmRuntime({ homeDir: "./microvms" });
const env = await runtime.create({ image: "python:slim", name: "scratch" });
await env.start();
const result = await env.run("python", ["-c", "print('hello from a box')"]);
await env.destroy();
await runtime.shutdown();
```

The API: `createEnvironment(options)` and `MicrovmRuntime.create(options)` return a `SecureEnvironment` with **create** (the call itself), **start**, **run**, **snapshot**, **restoreSnapshot**, **stop** and **destroy**. Options cover `image` or `rootfsPath`, CPUs and memory, host volumes, loopback-published ports, network policy, entrypoint, command and environment variables.

The runtime underneath is [acrylmicrovm](https://github.com/acryldev/acrylmicrovm), a normal dependency of this package. It needs macOS Apple Silicon (Hypervisor.framework) or Linux with `/dev/kvm`; Windows runs through WSL2 with KVM. Each box has its own kernel and is isolated from the host by the hypervisor and the sandboxed helper.

## Crypto primitives

The root export, `import { ... } from "acrylmicrovmts"`, carries the end-to-end encryption core the microVM projects use:

- OPAQUE asymmetric password login (RFC 9807) using `@serenity-kit/opaque`.
- Argon2id key derivation and HKDF/SHA-256 helpers using `@noble/hashes`.
- libsodium sealed boxes, X25519 key exchange and Ed25519 signatures.
- Device keyrings with envelopes and key boxes, derivation-trace key management, signed chains and audit logs, capability shares and invitations.
- An encrypted relay transport and the account service pieces around it.

The same core powers [acrylvault](https://github.com/acryldev/acrylvault), the all-in-one secrets server and broker. Server installs, agent brokers, desktop app and Bitwarden compatibility live there.

## Development

```sh
npm install
npm run build
npm run test
npm run typecheck
```

Node.js 20 or newer. `npm run check` runs the prompt check, typecheck, tests and build. The microVM API lives in `src/microvms.ts`; crypto primitives in `src/crypto.ts`, `src/opaque.ts`, `src/keyring.ts`, `src/chain.ts`, `src/audit.ts`. The crypto documentation is in [docs/README.md](docs/README.md).

MIT licence. See [LICENSE](LICENSE).
