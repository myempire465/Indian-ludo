import type { GameState } from '../types.js';
import { MovementEngine } from '../pawn/MovementEngine.js';

export class RuleBasedAI {
  static choosePawn(state: GameState, movablePawns: number[]): number {
    if (movablePawns.length === 1) return movablePawns[0];
    const roll   = state.lastRoll!.value;
    const player = state.players[state.currentPlayerId];
    const path   = state._playerPaths![player.id];
    let best = movablePawns[0], bestScore = -Infinity;
    for (const idx of movablePawns) {
      const pawn  = player.pawns[idx];
      const toIdx = Math.min(pawn.pathIndex + roll, path.length - 1);
      let score   = toIdx;
      if (toIdx === path.length - 1) score += 10000;
      const mock = MovementEngine.computeMove(state, idx);
      if (mock.captured.length > 0) score += 5000;
      if (!pawn.completedOuterLoop && toIdx > state._outerTrackEnd!) score += 2000;
      if (score > bestScore) { bestScore = score; best = idx; }
    }
    return best;
  }
}
