import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import {
  GameEngine,
  type GameConfig, type GameState, type MoveResult,
} from '@ludo/game-engine';

interface GameStore {
  engine:          GameEngine | null;
  state:           GameState | null;
  lastMove:        MoveResult | null;
  movablePawnIds:  ReadonlySet<string>;
  aiThinking:      boolean;
  toast:           string | null;

  initGame:    (config: GameConfig) => void;
  roll:        () => void;
  applyMove:   (pawnIndex: number) => void;
  applyAIMove: () => void;
  resetGame:   () => void;
  clearToast:  () => void;
}

function getMovableIds(engine: GameEngine): ReadonlySet<string> {
  const s = engine.getState();
  if (s.phase !== 'SELECTING') return new Set();
  const player = s.players[s.currentPlayerId];
  return new Set(engine.getMovablePawns().map(i => player.pawns[i].id));
}

export const useGameStore = create<GameStore>()(
  subscribeWithSelector((set, get) => ({
    engine: null, state: null, lastMove: null,
    movablePawnIds: new Set(), aiThinking: false, toast: null,

    initGame: (config) => {
      const engine = new GameEngine(config);
      set({ engine, state: { ...engine.getState() },
            lastMove: null, movablePawnIds: new Set(), toast: null });
    },

    roll: () => {
      const { engine } = get();
      if (!engine) return;
      engine.roll();
      const ns = engine.getState();
      const ids = getMovableIds(engine);
      let toast: string | null = null;
      if (ids.size === 0 && ns.phase === 'ROLLING') toast = 'No legal moves — turn passed';
      set({ state: { ...ns }, movablePawnIds: ids, toast });
    },

    applyMove: (pawnIndex) => {
      const { engine } = get();
      if (!engine) return;
      const result = engine.applyMove(pawnIndex);
      if (!result) return;
      const ns = engine.getState();
      let toast: string | null = null;
      if (result.captured.length > 0)   toast = 'Captured! Extra turn 🎯';
      else if (result.reachedMane)       toast = 'Reached the Mane! 🏠';
      else if (result.consecutiveBonusCancel) toast = '3 bonus rolls — turn cancelled!';
      set({ state: { ...ns }, lastMove: result,
            movablePawnIds: getMovableIds(engine), toast });
    },

    applyAIMove: () => {
      const { engine } = get();
      if (!engine) return;
      engine.applyAIMove();
      const ns = engine.getState();
      set({ state: { ...ns }, lastMove: null,
            movablePawnIds: getMovableIds(engine), aiThinking: false });
    },

    resetGame: () => {
      const { engine } = get();
      if (!engine) return;
      engine.reset();
      set({ state: { ...engine.getState() }, lastMove: null,
            movablePawnIds: new Set(), toast: null, aiThinking: false });
    },

    clearToast: () => set({ toast: null }),
  }))
);
