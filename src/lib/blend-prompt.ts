/** The `engines.node` range in @acryldev/blends' package.json (version 1.7.53, read 2026-12-16). */
export const NODE_ENGINE_RANGE = '>=22.19.0'

export interface SetupBlend {
  readonly id: string
  readonly name: string
}

/** A short, filesystem-safe folder name for a Blend's new app. */
export function folderForBlend(name: string): string {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40)
    .replace(/-+$/g, '')
  return slug === '' ? 'blend-app' : slug
}

/** The ready prompt behind "Copy prompt: let your agent set it up": the same for every Blend except its name, id and folder. */
export function setupPrompt(blend: SetupBlend, nodeRange: string = NODE_ENGINE_RANGE): string {
  const folder = folderForBlend(blend.name)
  const name = blend.name.replace(/"/g, "'")
  return [
    `Set up the "${name}" ACRYL Blend (\`${blend.id}\`) locally.`,
    '',
    '1. Detect the OS and shell: macOS or Linux (bash/zsh), or Windows (PowerShell).',
    '   On Windows, use `npm.cmd` and `npx.cmd` if plain `npm` or `npx` fails.',
    '2. Check Node.js: run `node --version` and `node -p "process.features.typescript"`.',
    `   The version must satisfy \`${nodeRange}\` (the \`engines.node\` range of \`@acryldev/blends\`),`,
    '   and the second command must print strip or transform (some distro Node packages',
    '   lack TypeScript support). If Node.js is missing, too old, or fails that check,',
    '   ask me first, then install it the official way for this OS: the nodejs.org installer,',
    '   Homebrew (`brew install node`), `winget install OpenJS.NodeJS.LTS`, or nvm / the',
    '   nodejs.org tarball on Linux (a distro package only if it passes the TypeScript check).',
    '   Never install system software without asking.',
    '3. Check npm and npx work: run `npm --version` and `npx --version`. If this Blend',
    '   needs corepack or pnpm, check `corepack --version` and `pnpm --version`, and',
    '   enable pnpm with `corepack enable` the same way; ask me before installing anything.',
    `4. Create the app in a new folder: if \`./${folder}\` already exists, choose a new`,
    '   short name instead of overwriting it. Run',
    `   \`npm create @acryldev/blends@latest ${folder} -- --from ${blend.id}\`, then \`cd ${folder}\`.`,
    "5. Read the new app's `README.md` for extra prerequisites. Some Blends need more;",
    '   for example ACRYLDAW has a local Python engine and setup scripts. Do only what',
    '   the README says, and ask me before any large download (models) or system install.',
    '6. Install and run: `npm install`, then `npm run dev`. Wait for the printed local',
    '   address and check that it answers. Tell me the address and how to stop it',
    '   (`Ctrl+C`). Mention that `npm run desktop` opens it in its own window if I want that.',
    '7. Report back in plain words: what was installed, where the app folder is, and anything I must do next.',
    '8. Safety: do not use `sudo` or administrator rights unless I agree; do not change',
    '   global settings beyond installing Node.js; never paste or store API keys.',
  ].join('\n')
}
