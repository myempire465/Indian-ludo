# Product Roadmap — Chowka Bara Platform

## Vision
A production-grade web platform for Indian traditional strategy board games,
starting with Chowka Bara (Ashta Chamma / Indian Ludo), scalable to a full
gaming ecosystem with online multiplayer, leaderboards, and cosmetic monetization.

---

## Phase 1 — MVP (Current Sprint)
**Target: Playable locally in browser**

### Milestone 1 ✅ — Monorepo & Game Engine
- [x] pnpm workspace monorepo (`apps/web`, `apps/server`, `packages/game-engine`, `packages/ui`)
- [x] TypeScript strict mode across all packages
- [x] `@ludo/game-engine` — framework-agnostic pure TS
  - [x] Rotation-based path generation (P1 canonical, P2/P3/P4 rotated)
  - [x] Shell dice system (0 open=8, 4 open=4, bonus turns)
  - [x] 3-consecutive-bonus-roll cancellation
  - [x] Inner-track entry gate (capture + outer loop required)
  - [x] Gatti/blockade logic
  - [x] Safe house capture immunity
  - [x] Rule-based AI (Win > Capture > Unlock > Advance)
  - [x] 29/29 unit tests passing

### Milestone 2 — React Board UI
- [ ] SVG board renders correctly for 5x5
- [ ] All 4 player paths visualized correctly
- [ ] Pawn click-to-move with highlight ring
- [ ] Roll button + shell indicator
- [ ] HUD: player scores, turn indicator, bonus badge
- [ ] AI auto-play with timing delays

### Milestone 3 — Polish & PWA
- [ ] Shell dice animation (flip/tumble CSS)
- [ ] Pawn move animation (CSS translate)
- [ ] Capture flash + pawn return animation
- [ ] Particle burst on reaching Mane
- [ ] Sound effects (Howler.js)
- [ ] Dark/light theme toggle
- [ ] PWA manifest + service worker
- [ ] Mobile-first responsive layout

### Milestone 4 — Deploy
- [ ] Vercel deploy for `apps/web`
- [ ] CI/CD via GitHub Actions
- [ ] Lighthouse score > 90

---

## Phase 2 — Online Multiplayer
- [ ] Node.js server (`apps/server`) with Socket.io
- [ ] Server-authoritative move validation using shared engine
- [ ] Game room creation + friend invite via share link
- [ ] Matchmaking queue
- [ ] Player profiles (guest → registered)
- [ ] Supabase auth (Google OAuth + email)
- [ ] Leaderboards
- [ ] Game replay system

---

## Phase 3 — Monetization
- [ ] Google AdSense integration
- [ ] Rewarded ads for cosmetic unlocks
- [ ] Premium subscription (no ads + exclusive content)
- [ ] Cosmetic shop: board skins, pawn skins, shell themes
- [ ] Tournament system with entry fees
- [ ] Daily login rewards + streak system
- [ ] 7x7 advanced board variant

---

## Architecture Principles
1. Engine is the single source of truth — frontend and backend share identical rule logic
2. Every move validated server-side in Phase 2 (no client trust)
3. Board size agnostic — 7x7 adds paths without engine rewrite
4. State serializable — enables replay, resume, and spectating
