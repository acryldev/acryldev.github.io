# REST API testing

- Page: https://acryl.dev/acrylmicrovm/docs/contributing/development/rest-api-testing
- Source: https://github.com/acryldev/acrylmicrovm/blob/main/docs/contributing/development/rest-api-testing.md
- Project: ACRYL microVMs

# REST API testing

This document defines the reusable ACRYL microVMs REST API test flow. It covers the
public REST contract, the existing SDK -> API -> Runner -> VM E2E suite, the
CLI command matrix, and both API-key and OIDC authentication modes.

## Test stack

```mermaid
flowchart LR
  OpenAPI["openapi/box.openapi.yaml"] --> Inventory["test:rest:inventory"]
  Pytest["apps/e2e/cases"] --> E2E["test:rest:e2e AUTH=api-key|oidc"]
  CLI["acrylmicrovm CLI"] --> Matrix["test:rest:cli AUTH=api-key|oidc SCOPE=smoke|full"]
  Inventory --> Report["test:rest:report"]
  E2E --> Report
  Matrix --> Report
  E2E --> API["NestJS REST API"]
  Matrix --> API
  API --> Runner["acrylmicrovm-runner"]
  Runner --> VM["libkrun VM"]
```

## Coverage

The suite under `apps/e2e` is already REST-backed. It builds a Python
SDK REST client and verifies that requests reach the API and Runner. It is not
a local FFI test path.

The workflow provides:

- static coverage inventory based on `openapi/box.openapi.yaml`;
- explicit `AUTH=api-key` and `AUTH=oidc` modes for REST E2E;
- a CLI command matrix for REST API behavior;
- explicit skips for commands or SDK entry points that are not REST-backed yet;
- shared output artifacts under `target/rest-test-report`.

## Where to run

Run heavy verification on the dev machine or in CI. Do not run full REST E2E,
CLI integration, or `make test:apps` on the local Mac unless local rebuilds are
intentional.

For a focused API check:

```bash
make test:apps:api FILTER=AcrylMicrovmWsProxyService
```

Full validation belongs on the dev machine:

```bash
make test:rest:e2e AUTH=api-key
make test:rest:e2e AUTH=oidc
make test:rest:cli AUTH=api-key SCOPE=smoke
make test:rest:cli AUTH=oidc SCOPE=full
```

## Authentication inputs

### API key

REST E2E:

```bash
export ACRYLMICROVM_E2E_AUTH=api-key
export ACRYLMICROVM_E2E_API_KEY=<api-key>
export ACRYLMICROVM_E2E_API_URL=http://localhost:3000/api
make test:rest:e2e AUTH=api-key
```

CLI matrix:

```bash
export ACRYLMICROVM_REST_URL=https://<api-host>/api
export ACRYLMICROVM_API_KEY=<api-key>
make test:rest:cli AUTH=api-key SCOPE=smoke
```

### OIDC

REST E2E:

```bash
export ACRYLMICROVM_E2E_AUTH=oidc
export ACRYLMICROVM_E2E_OIDC_TOKEN=<access-token>
export ACRYLMICROVM_E2E_API_URL=http://localhost:3000/api
make test:rest:e2e AUTH=oidc
```

If `ACRYLMICROVM_E2E_OIDC_TOKEN` is not set, the E2E helper reads the local OIDC
profile and runs `acrylmicrovm auth whoami` first. That keeps token refresh behavior
aligned with real CLI commands.

The CLI matrix needs an existing OIDC login, or a profile that already contains
a valid OIDC session. Keep `ACRYLMICROVM_API_KEY` unset when running OIDC because it
takes precedence over profile credentials.

```bash
unset ACRYLMICROVM_API_KEY
acrylmicrovm --profile dev-oidc --url https://<api-host>/api auth login --method browser
ACRYLMICROVM_PROFILE=dev-oidc make test:rest:cli AUTH=oidc SCOPE=full
```

Both REST E2E auth modes discover `path_prefix` through `/v1/me` by default.
Only set `ACRYLMICROVM_E2E_PREFIX` when intentionally overriding server discovery.

## Request flow

```mermaid
sequenceDiagram
  participant Dev as Dev machine
  participant CLI as acrylmicrovm CLI / SDK
  participant API as REST API
  participant Runner as Runner
  participant VM as VM

  Dev->>CLI: run matrix or pytest
  CLI->>API: GET /v1/me with API key or OIDC bearer
  API-->>CLI: principal + path_prefix
  CLI->>API: create/list/exec/cp/stats requests
  API->>Runner: proxy runtime request
  Runner->>VM: create box / exec command
  VM-->>Runner: stdout + exit status
  Runner-->>API: result stream
  API-->>CLI: HTTP/WebSocket response
```

## Checklist

1. Static coverage inventory:

   ```bash
   make test:rest:inventory
   ```

2. Prepare the local E2E stack on the dev machine:

   ```bash
   make test:e2e:setup
   ```

3. Run API-key REST E2E:

   ```bash
   make test:rest:e2e AUTH=api-key
   ```

4. Prepare OIDC credentials:

   ```bash
   export ACRYLMICROVM_E2E_OIDC_TOKEN=<access-token>
   ```

5. Run OIDC REST E2E, or only the attach narrow check:

   ```bash
   make test:rest:e2e AUTH=oidc FILTER=attach
   ```

6. Run the CLI matrix on dev:

   ```bash
   make test:rest:cli AUTH=api-key SCOPE=smoke
   make test:rest:cli AUTH=oidc SCOPE=full
   ```

7. Generate the aggregate report:

   ```bash
   make test:rest:report
   ```

## Skip rules

Skips must be explicit in artifacts. Current intentional skips:

- `acrylmicrovm info`: reports local runtime/options, not REST-backed behavior.
- `acrylmicrovm logs`: reads local runtime console logs, not REST-backed stdout.
- `acrylmicrovm pull` and `acrylmicrovm images`: these commands always use the embedded
  runtime (see `docs/reference/cli/README.md`), so they say nothing about REST.
- `acrylmicrovm remove`: no such command exists; `acrylmicrovm rm` is the supported
  command.
- C/Go/Node E2E entry-point tests under `AUTH=oidc`: these SDK smoke drivers
  currently expose only API-key credential inputs.

## Artifacts

All reusable artifacts are written to:

```text
target/rest-test-report/
```

Key files:

- `rest-inventory.md` and `rest-inventory.json`;
- `cli-matrix-<auth>-<scope>.log`;
- `cli-matrix-<auth>-<scope>.skips`;
- `cli-matrix-<auth>-<scope>.md`;
- `rest-report.md`.

## Operating principles

- Run smoke first, then the full matrix.
- Keep authentication modes isolated; do not set `ACRYLMICROVM_API_KEY` for OIDC CLI
  tests.
- Use isolated `ACRYLMICROVM_HOME` / `ACRYLMICROVM_PROFILE` values when testing
  credentials.
- Do not restart the dev API casually; restart only after narrow checks pass
  and API-side behavior needs verification.
- After API code changes, deploy or restart only the API surface under test,
  then rerun the `AUTH=oidc` attach/exec coverage.
