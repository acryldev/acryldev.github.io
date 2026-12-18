# acryl.dev

Public website and source-aware package portal for **ACRYL - Agent Context Relay Yielding Lifecycles**.

Built with React 19, TypeScript, Vite, Tailwind CSS 4, and React Router.

## Community

- ⭐ Support ACRYL: [star the project on GitHub](https://github.com/acryldev/acryl)
- 💬 Join the discussion: [Discord](https://discord.gg/cY9KXMex69)

## Local development

```bash
pnpm install
pnpm dev
```

Run the complete local gate:

```bash
pnpm check
```

## Catalog

Package discovery reads the public, read-only DSH 1024Store v2 API at runtime. This supplies live search, categories, pagination, install counts, stars, and recent additions across the upstream catalog.

A committed static catalog provides the initial render and automatic fallback when the live registry is unavailable. Regenerate it from a local upstream checkout with:

```bash
ACRYL_CATALOG_SOURCE=../awesome-deepseek-harness-plugins pnpm catalog:sync
```

Only verified npm package commands are offered. Source-only entries remain browse-only. Package sources remain visible, and catalog inclusion is not presented as ACRYL-native compatibility. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

### Blends catalog

`/blends` reads the Blends registry's generated `catalog.json` live (`https://acrylblends.github.io/registry/catalog.json`), the same file acrylblends.github.io builds and reads. It is rebuilt on every Acryl Blends deploy (push and hourly) from `registry/index.json`, `registry/discovered.json` and the taxonomy placement map, so a reviewed or discovered Blend, its placement and search results appear on both sites without copying data between them. The page's taxonomy grid and Blends store both come from that catalog (`entries` and `taxonomy`). The build runs `scripts/check-blends-catalog.mjs` first and fails when the catalog cannot be read or is malformed (`BLENDS_CATALOG_URL` overrides the address for a local check; `VITE_BLENDS_REGISTRY_BASE` points a local build at another registry copy).

`deploy-pages.yml` runs on pushes, every 15 minutes (the fallback refresh of npm packages, Updates, stars and the catalog check), and on a `blends-registry-updated` repository dispatch. acrylblends.github.io sends that dispatch after it deploys a changed registry and catalog. It needs the `ACRYL_DEV_DISPATCH_TOKEN` secret in `acrylblends/acrylblends.github.io`: a fine-grained PAT (or app token) with `Contents: read and write` on `acryldev/acryldev.github.io`. Until that secret exists, the registry's step leaves a notice and acryl.dev still picks up the new catalog on its 15-minute schedule (and on the next visit, because the page reads the catalog live).

## Deployment

`.github/workflows/deploy-pages.yml` builds and deploys the organization site at [acryldev.github.io](https://acryldev.github.io). The repository must retain the special `acryldev.github.io` name for this root URL. Keep the Pages custom-domain setting empty until `acryl.dev` DNS points to GitHub Pages. Only then add `public/CNAME` with `acryl.dev` and configure the Pages custom domain.

GitHub Pages is sufficient for this read-only release: landing pages, live upstream discovery, static fallback, package detail pages, install commands, and documentation. Authentication, submissions, ACRYL-owned analytics, trust verification, or any public write API will need an ACRYL backend. Cloudflare Worker/D1 is a stronger fit for that phase than moving the static site to Netlify alone.

### DNS for `acryl.dev`

Configure the domain provider with GitHub Pages' current apex-domain records and add `www` as a CNAME to `acryldev.github.io`. Verify the exact values in GitHub's Pages documentation before changing DNS. Once the records resolve, add `acryl.dev` in repository Settings -> Pages, restore `public/CNAME`, and enforce HTTPS after the certificate is issued. Do not configure the custom domain first: GitHub redirects `acryldev.github.io` to it before the domain resolves.
