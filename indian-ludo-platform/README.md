# Chowka Bara — Indian Ludo Platform

> Production-grade web platform for traditional Indian strategy board games.

## First-time Setup

```bash
# 1. Install all workspace dependencies (creates @ludo/game-engine symlink)
pnpm install

# 2. Start dev server
pnpm dev:web
# → http://localhost:5173
```

> **If you skip `pnpm install` and run `pnpm dev:web` directly, Vite will error**
> with `Failed to resolve import "@ludo/game-engine"` — the workspace symlink
> in `apps/web/node_modules/@ludo/` won't exist yet.

## Scripts

| Command | Description |
|---|---|
| `pnpm install` | Install all deps + create workspace symlinks |
| `pnpm dev:web` | Start Vite dev server |
| `pnpm test` | Run game engine unit tests (29 tests) |
| `pnpm build` | Production build |

## How workspace resolution works

`@ludo/game-engine` is a local TypeScript package. After `pnpm install`:

```
apps/web/node_modules/@ludo/game-engine
  → ../../../../packages/game-engine   (pnpm symlink)
```

`vite.config.ts` also adds an explicit alias pointing directly at the TS source:

```ts
'@ludo/game-engine': fileURLToPath(
  new URL('../../packages/game-engine/src/index.ts', import.meta.url)
)
```

This means **no build step** for the game engine during development —
Vite handles TypeScript directly. The `dist/` output is only needed for
publishing the package or running it in Node (Phase 2 server).

## Packages

| Package | Description |
|---|---|
| `packages/game-engine` | Pure TypeScript game engine — zero runtime deps |
| `packages/ui` | Shared UI primitives (Phase 2) |
| `apps/web` | React + Vite frontend → deploys to Vercel |
| `apps/server` | Node.js + Socket.io backend → Phase 2 |

## Architecture

See `docs/PRODUCT_ROADMAP.md` for full milestone breakdown.
