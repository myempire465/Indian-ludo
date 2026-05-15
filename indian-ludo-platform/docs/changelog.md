## [0.3.0] — Milestone 2 Complete — Gameplay Corrections + Traditional UI

### Fixed (Engine)
- **Path direction**: canonical path now goes RIGHT first from home (east→south→west→north), matching real Chowka Bara movement
- **2-player positioning**: positions [0,2] = top + bottom (opposite sides, not adjacent)
- **3-player**: positions [0,1,3] — evenly distributed
- **Stacking rule**: max 2 same-player pawns per non-home/non-Mane cell
- **Capture rule**: landing on 1 or 2 opponent pawns captures exactly ONE — not full blockade wipe
- **Inner track**: clockwise direction confirmed; entry requires completedOuterLoop + hasEverCaptured
- **GameEngine.injectBoard**: paths mapped by player.position (not player.id) — critical for correct routing
- **7x7 board**: full path implemented (24 outer + 16 middle ring + 8 inner + 1 mane = 49 cells)
- **PlayerColor + DiceType**: added to GameConfig and Player types

### Added (UI — matches reference mockup)
- **SetupFlow**: 3-screen setup (board size+players+mode → colors+dice → preview+start)
- **Parchment theme**: warm beige/sandalwood, dark brown text, serif fonts, zero neon
- **Board**: cross-diagonal X lines on every cell (matching real board photo), no MANE text, golden ✦ center, subtle safe square symbols
- **RollArea**: hand SVG throw animation, tumbling seeds/cowries, result display — placed below board
- **CowrieShell SVG**: white oval with central slit + ridge lines, dark when face-down
- **TamarindSeed SVG**: half cream/half dark-brown split seed matching uploaded photo
- **PlayerBar**: horizontal score strip with pawn pips
- **TurnBanner**: compact header with player indicator, consecutive roll counter
- **GameOverModal**: traditional parchment style winner screen
- **Viewport-fit layout**: header + board + roll + playerbar all visible at 100% zoom, no scroll
- **useSound**: AudioContext tones (no external files)

### Tests
- 33/33 passing
- New: 7x7 path tests, RIGHT-first direction test, 2-player opposite position test, max-2-stack test
## [0.2.0] — Milestone 2 + 3 — Full UI + Animations

### Fixed
- **Critical**: workspace `@ludo/game-engine` import resolution
  - `vite.config.ts` now uses `fileURLToPath(new URL(..., import.meta.url))` for absolute alias
  - `packages/game-engine/package.json` exports point to `./src/index.ts` (no build step for dev)
  - `package.json` root adds `pnpm.onlyBuiltDependencies: ["esbuild"]` to unblock pnpm v9+ install
  - `pnpm-workspace.yaml` cleaned of corrupted `allowBuilds` artifact
  - `vercel.json` added for correct Vercel monorepo build

### Added
**Store (`gameStore.ts`)**
- `movablePawnIds` — computed from engine, eliminates duplicate validation logic in UI
- `aiThinking` — flag for AI thinking indicator
- `toast` — ephemeral message system (capture, bonus, no legal moves, cancelled turn)
- `clearToast` action

**Components**
- `ShellDice.tsx` — animated SVG cowrie shells; flip animation per shell, roll-spin during rolling
- `GameOverModal.tsx` — winner badge, per-player scores, Rematch / Home actions
- `Toast.tsx` — auto-dismissing notification overlay (2.6s)

**Board.tsx** (rewritten)
- Uses `movablePawnIds` from store (engine is single source of truth)
- Blockade 👑 crown indicator on Gatti cells
- Capture flash animation (red overlay, SVG `<animate>`)
- Inner highlight on pawn circles
- Correct multi-pawn 2×2 quadrant offsets for mixed-player cells
- Finished pawns tiled correctly in Mane

**HUD.tsx** (rewritten)
- Integrates `ShellDice` component
- AI thinking indicator in turn banner
- Mute toggle button (🔊/🔇)
- Consecutive bonus roll counter (e.g. "2/3🎲")
- `useSound` hook integration — fires on roll, move, capture, mane, win, bonus

**GameScreen.tsx** (rewritten)
- AI auto-play with variable human-feel timing (900–1300ms roll, 550–850ms move)
- Phase + player change detection to prevent double-firing effects
- `Toast` and `GameOverModal` integrated

**Hooks**
- `useSound.ts` — AudioContext tone synthesis; no external audio files required

**Config**
- `assets/tokens.css` — complete CSS variable system + global reset + scrollbar styling
- `.github/workflows/ci.yml` — GitHub Actions: install, test, typecheck, build
- `vercel.json` — Vercel monorepo config
- `.npmrc` — pnpm workspace settings
- `setup.sh` — one-time first-run script

# Changelog

All notable changes to this project. Follows [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).

---

## [Unreleased] — Milestone 2 in progress

### Added
- SVG board renderer (`Board.tsx`) — cells, safe houses, Mane center
- Pawn occupancy map with multi-pawn grid layout per cell
- Animated highlight rings on movable pawns (SVG `<animate>`)
- HUD component: shell indicator, roll button, turn label, player scores
- Home screen: player count selector, vs AI / local multiplayer toggle
- AI auto-play loop in `GameScreen` with realistic timing delays

---

## [0.1.0] — Milestone 1 — Game Engine

### Added
- pnpm monorepo workspace (`apps/web`, `apps/server`, `packages/game-engine`, `packages/ui`)
- `@ludo/game-engine` package — pure TypeScript, zero runtime dependencies
  - `BoardConfig.ts` — rotation-based path generation for any player count
    - P1: top-middle (0,2), P2: right-middle (2,4), P3: bottom-middle (4,2), P4: left-middle (2,0)
    - Rotation formula: 90° CW = `(r,c) → (c, maxIndex-r)`
    - Path structure: `[outerPath(16), innerPath(8), mane(1)]` = 25 cells for 5x5
  - `ShellDice.ts` — cowrie shell logic (0 open=8, bonus; 4 open=4, bonus; 1-3 normal)
  - `MovementEngine.ts` — move validation, capture, blockade (Gatti), safe house immunity
  - `GameEngine.ts` — turn orchestration, bonus turn logic, 3-consecutive-cancel, AI delegation
  - `RuleBasedAI.ts` — heuristic AI (Win > Capture > Unlock inner track > Advance)
  - Inner-track entry gate: requires `completedOuterLoop` AND `hasEverCaptured`
  - 29/29 unit tests passing (Vitest)
- React + Vite web app scaffold
- Zustand game store wrapping GameEngine
- PWA manifest (vite-plugin-pwa)
- Indian-inspired design tokens (dark indigo + saffron + gold)
- Google Fonts: Cinzel (display) + DM Sans (body)

### Architecture Decisions
- Engine paths defined as `[...outerPath, ...innerPath, mane]` for scalability
- Board is size-agnostic: 7x7 support requires only new path definitions
- Rotation-based generation ensures all player paths are geometrically consistent
- Engine is the single source of truth — shared between frontend (local) and server (online)
