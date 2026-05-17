import type { GameState } from '../types.js';
import { MovementEngine } from '../pawn/MovementEngine.js';
import { getTraversal } from '../board/TraversalTables.js';

export class RuleBasedAI {
  static choosePawn(state: GameState, movablePawns: number[]): number {
    if (movablePawns.length === 1) return movablePawns[0];
    
    const roll   = state.lastRoll!.value;
    const player = state.players[state.currentPlayerId];
    const traversal = getTraversal(player.position as any, state.config.boardSize);
    const pathLength = traversal.cellIds.length;
    
    let best = movablePawns[0], bestScore = -Infinity;
    
    for (const idx of movablePawns) {
      const pawn  = player.pawns[idx];
      const toIdx = Math.min(pawn.pathIndex + roll, pathLength - 1);
      
      let score   = toIdx;
      
      // Huge bonus for reaching goal
      if (toIdx === pathLength - 1) {
        score += 10000;
      }
      
      // Bonus for capturing
      const mock = MovementEngine.computeMove(state, idx);
      if (mock.captured.length > 0) {
        score += 5000;
      }
      
      // Bonus for advancing inner loop
      if (pawn.pathIndex <= traversal.outerEnd && toIdx > traversal.outerEnd) {
        score += 2000;
      }
      
      if (score > bestScore) { 
        bestScore = score; 
        best = idx; 
      }
    }
    
    return best;
  }
}
