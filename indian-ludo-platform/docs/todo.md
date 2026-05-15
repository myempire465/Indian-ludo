# TODO — Active Tasks

## 🔥 Now (Milestone 3 — Deploy)
- [ ] Run `pnpm dev:web` locally and do full visual QA pass
- [ ] Verify all 4 player paths render on board (check P2/P3/P4 start positions visually)
- [ ] Test 2-player, 3-player, 4-player games end-to-end
- [ ] Add /public/favicon.svg (placeholder currently missing)
- [ ] Add /public/icon-192.png and /public/icon-512.png for PWA
- [ ] Test PWA install prompt on mobile Chrome
- [ ] Vercel project: connect GitHub repo, set root to `/`, framework to Vite
- [ ] Confirm `vercel.json` builds correctly on Vercel CI

## 📋 Backlog — Phase 1 Remaining
- [ ] Tutorial overlay — interactive rules walkthrough (tap-through)
- [ ] Rules modal accessible from HUD
- [ ] Theme toggle (dark / light / high-contrast)
- [ ] Replace AudioContext tones with real .ogg sound files
- [ ] Pawn move CSS translate animation (framer-motion or CSS transition)
- [ ] Confetti burst on win (canvas-confetti or CSS)
- [ ] `consecutiveBonusRolls` display: show 1/3, 2/3 warning in HUD

## 📋 Backlog — Phase 2 (Online Multiplayer)
- [ ] Node.js server scaffold (`apps/server`)
- [ ] Socket.io room management
- [ ] Server-authoritative move validation (reuse @ludo/game-engine)
- [ ] Supabase auth (Google OAuth + email/password)
- [ ] Player profiles + avatars
- [ ] Leaderboard (top 100 global + friends)
- [ ] Game replay system (serialize moveHistory)
- [ ] Friend invite via shareable room URL

## 📋 Backlog — Phase 3 (Monetization)
- [ ] Google AdSense integration
- [ ] Rewarded ads for cosmetic unlocks
- [ ] Cosmetic shop: board skins, pawn skins, shell themes
- [ ] Premium subscription (Stripe)
- [ ] Tournament mode
- [ ] Daily login rewards + streak system
- [ ] 7x7 board variant (path definition only — engine ready)

## ✅ Done
- [x] Monorepo scaffold: pnpm workspace, `apps/web`, `apps/server`, `packages/game-engine`
- [x] Workspace resolution fix: `fileURLToPath` alias + `pnpm.onlyBuiltDependencies`
- [x] `.npmrc` + `pnpm-workspace.yaml` cleaned
- [x] `setup.sh` and `README.md` with first-run instructions
- [x] @ludo/game-engine — complete TypeScript implementation
- [x] Rotation-based path generation (P1 canonical → P2/P3/P4 rotated 90°/180°/270°)
- [x] Inner-track gate: `completedOuterLoop && hasEverCaptured`
- [x] Shell dice: 0→8 bonus, 4→4 bonus, 3-consecutive-cancel
- [x] Gatti/blockade detection
- [x] Safe house immunity
- [x] RuleBasedAI (Win > Capture > Unlock > Advance)
- [x] 29/29 unit tests (Vitest)
- [x] React + Vite web app (PWA via vite-plugin-pwa)
- [x] Zustand store with `movablePawnIds`, `aiThinking`, `toast`
- [x] Board.tsx: SVG cells, safe houses, Mane, pawn occupancy, blockade 👑 crown, capture flash
- [x] ShellDice.tsx: animated SVG cowrie shells with flip + roll animations
- [x] HUD.tsx: roll button, shell display, AI thinking state, mute toggle, score row
- [x] GameOverModal: winner announcement, per-player stats, Rematch / Home
- [x] Toast notifications: capture, Mane, no legal moves, cancelled turn
- [x] GameScreen: AI auto-play loop with human-feel timing (900–1300ms)
- [x] useSound hook: AudioContext tones for roll, move, capture, mane, win, bonus
- [x] Design tokens: full CSS variable system (dark theme, Indian palette)
- [x] GitHub Actions CI: install → test → typecheck → build on push/PR
- [x] vercel.json: monorepo build config for Vercel deployment
