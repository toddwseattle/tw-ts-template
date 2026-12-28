# Getting Started

## 1. Clone or copy the template

```bash
git clone <this-repo> my-project
cd my-project
```

Or use GitHub's "Use this template" button to create a new repo from it.

## 2. Rename the `@tmpl` scope

Every package and path alias uses `@tmpl` as a placeholder. Replace it with your project
scope (e.g. `@myapp`, `@acme`) before your first commit.

Find all occurrences:

```bash
grep -r '@tmpl' --include='*.json' --include='*.ts' --include='*.md' -l
```

Files to edit:

| File                                 | What to change                                                 |
| ------------------------------------ | -------------------------------------------------------------- |
| `tsconfig.base.json`                 | `paths` keys: `"@tmpl/shared-types"` → `"@myapp/shared-types"` |
| `packages/shared-types/package.json` | `"name": "@tmpl/shared-types"`                                 |
| `apps/web/package.json`              | `dependencies: { "@tmpl/shared-types": ... }`                  |
| `apps/cli/package.json`              | `dependencies: { "@tmpl/shared-types": ... }`                  |
| `*.ts` source files                  | `import ... from '@tmpl/shared-types'`                         |
| `*.md` files                         | `@tmpl/...` in `AGENTS.md` files and skills                    |
| `eslint.config.cjs`                  | `no-restricted-imports` allowlist comment (if present)         |

After editing, run `pnpm install` to regenerate the lockfile with the new package names.

## 3. Install dependencies

```bash
pnpm install
```

Requires Node 24 and pnpm 11. If you use nvm:

```bash
nvm use          # reads .nvmrc → node 24
npm install -g pnpm@11
```

## 4. Verify everything works

```bash
pnpm verify
```

This runs in order:

1. `pnpm lint` — ESLint, including Prettier formatting of code
2. `pnpm typecheck` — TypeScript across all packages
3. `pnpm build` — the web app and CLI
4. `pnpm test:coverage` — all Vitest suites, 70% coverage gate
5. `pnpm test:smoke` — runs the built CLI
6. `pnpm test:hooks` — checks the Claude Code hooks

All of them must pass before your first commit.

## 5. Start the dev server

```bash
pnpm dev          # http://localhost:5173
```

## 6. Initialize git

If you copied the template rather than cloning:

```bash
git init
git add .
```

Then make your first commit, using [Conventional Commits](https://www.conventionalcommits.org):

```bash
git commit -m "feat: start from tw-ts-template"
```

## 7. Rename and adjust the template content

The template ships with minimal placeholder content:

- `packages/shared-types/src/lib/example.ts` — delete or replace with your types
- `apps/web/src/` — replace `App.tsx` and sample components with your UI
- `apps/cli/src/commands/hello.ts` — replace with your command(s)

Keep the `AGENTS.md` files, skills and `docs/agent/`, and edit them as your project develops
rules of its own.

## What's next

- Read [agent-directories.md](agent-directories.md) to understand how the AI instruction
  stack works before you start building with an AI assistant
- Read [story-creation.md](story-creation.md) before starting your first feature
- Ask your assistant to use the `add-library` or `add-astro-app` skill when you need one
