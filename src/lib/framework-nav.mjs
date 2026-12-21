// The curated order of the main ACRYL documentation (acryl.dev/docs): sections, and the pages of each in reading order. A page of a section's folder that is not
// listed here follows the listed ones alphabetically, so a new page is never left out. Shared by the site and by the build of the plain-markdown version.
export const SECTIONS = [
  { title: "Introduction", keys: ["README"] },
  { title: "Getting started", folder: "getting-started", keys: ["getting-started/basic", "getting-started/nodejs", "getting-started/bun", "getting-started/deno", "getting-started/other-runtimes"] },
  { title: "API", folder: "api", keys: ["api/index", "api/acryl", "api/routing", "api/context", "api/request", "api/exception", "api/presets", "api/summary"] },
  { title: "Concepts", folder: "concepts", keys: ["concepts/motivation", "concepts/web-standard", "concepts/routers", "concepts/middleware", "concepts/developer-experience", "concepts/stacks", "concepts/benchmarks"] },
  { title: "Guides", folder: "guides", keys: ["guides/best-practices", "guides/helpers", "guides/middleware", "guides/validation", "guides/rpc", "guides/testing", "guides/create-acrylblends", "guides/share-blends", "guides/share-plugins", "guides/jsx", "guides/jsx-dom", "guides/faq", "guides/examples"] },
  { title: "Helpers", folder: "helpers", keys: [] },
  { title: "Middleware", folder: "middleware", keys: [] },
  { title: "Cordis", folder: "cordis", keys: ["cordis/acryl-in-a-cordis-app", "cordis/concepts", "cordis/mounting", "cordis/validation", "cordis/middleware", "cordis/transport-and-cancellation", "cordis/plugin-lifecycle", "cordis/node-server", "cordis/surfaces", "cordis/migration-from-0-3", "cordis/migration-from-dsh-webserver"] },
  { title: "Agents", folder: "agents", keys: ["agents/index"] },
  { title: "License", keys: ["LICENSE"] },
];

