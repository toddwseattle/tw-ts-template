# Getting Started

## 1. Clone or copy the template

```bash
git clone <this-repo> my-project
cd my-project
```

Or use GitHub's "Use this template" button to create a new repo from it.

## 2. Install dependencies

Requires Node 24.15 or later in the 24.x line, and pnpm 11. If you use nvm:

```bash
nvm install      # reads .nvmrc → latest Node 24
npm install -g pnpm@11
```

Then install the dependencies:

```bash
pnpm install
```

## 3. Set your package scope

Shared packages use a placeholder scope. Replace it with your own before your first commit:

```bash
pnpm init-scope @myproject
```

This updates package names, imports, path aliases, docs and the lockfile. You can run it again
to change the scope later.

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

All of them must pass before your first commit. While working, `pnpm check` is quicker: it runs
lint, typecheck and the unit tests.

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
