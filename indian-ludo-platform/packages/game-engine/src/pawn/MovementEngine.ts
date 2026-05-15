// ============================================================
// MovementEngine — Corrected stacking + capture rules.
//
// Stacking rule:
//   Max 2 same-player pawns on one cell (except home/Mane).
//   A player CANNOT move a 3rd pawn to a cell already holding
//   2 of their own pawns.
//
// Capture rule (CORRECTED — not Gatti/blockade):
//   If opponent lands on a cell with 1 or 2 same-player pawns:
//   - Captures exactly ONE pawn (sent to home)
//   - Remaining pawn (if 2 were there) stays on the cell
//   No blockade — opponents can always land on stacked cells.
//
// Safe squares: no captures allowed.
// ============================================================

import type { GameState, MoveResult } from '../types.js';
import { coordKey } from '../board/BoardConfig.js';

export class MovementEngine {
  static canPawnMove(state: GameState, pawnIndex: number, rollValue: number): boolean {
    const player = state.players[state.currentPlayerId];
    const pawn = player.pawns[pawnIndex];
    if (pawn.finished) return false;

    const pathLength   = state._pathLength!;
    const outerEnd     = state._outerTrackEnd!;
    const destIndex    = pawn.pathIndex + rollValue;

    // Cannot overshoot Mane — exact roll required
    if (destIndex > pathLength - 1) return false;

    // Inner-track gate: crossing outer→inner requires hasEverCaptured
    const crossesIntoInner = pawn.pathIndex <= outerEnd && destIndex > outerEnd;
    if (crossesIntoInner && !player.hasEverCaptured) return false;

    // Max-2 same-player stack check (not on home [index 0] or Mane [last index])
    const destIsHome = destIndex === 0;
    const destIsMane = destIndex === pathLength - 1;
    if (!destIsHome && !destIsMane) {
      const destCoord = state._playerPaths![player.id][destIndex];
      const stackCount = player.pawns.filter(p => {
        if (p.id === pawn.id || p.finished) return false;
        const pos = state._playerPaths![player.id][p.pathIndex];
        return pos.row === destCoord.row && pos.col === destCoord.col;
      }).length;
      if (stackCount >= 2) return false; // already 2 own pawns there
    }

    return true;
  }

  static computeMove(state: GameState, pawnIndex: number): Omit<MoveResult, 'consecutiveBonusCancel'> {
    const roll       = state.lastRoll!;
    const player     = state.players[state.currentPlayerId];
    const pawn       = player.pawns[pawnIndex];
    const path       = state._playerPaths![player.id];
    const safeCells  = state._safeCells!;
    const outerEnd   = state._outerTrackEnd!;

    const fromIndex = pawn.pathIndex;
    const toIndex   = Math.min(fromIndex + roll.value, path.length - 1);
    const dest      = path[toIndex];
    const reachedMane = toIndex === path.length - 1;

    // Capture: land on opponent(s) on non-safe cell → capture exactly ONE
    const captured: string[] = [];
    if (!reachedMane && !safeCells.has(coordKey(dest))) {
      outer:
      for (const opp of state.players) {
        if (opp.id === player.id) continue;
        const oppPath = state._playerPaths![opp.id];
        for (const oppPawn of opp.pawns) {
          if (oppPawn.finished) continue;
          const oppPos = oppPath[oppPawn.pathIndex];
          if (oppPos.row === dest.row && oppPos.col === dest.col) {
            captured.push(oppPawn.id); // capture ONE pawn only
            break outer;               // stop — only 1 capture per move
          }
        }
      }
    }

    const bonusTurn = roll.bonusTurn || reachedMane || captured.length > 0;
    const allFinished = player.finished + (reachedMane ? 1 : 0) === 4;

    return { pawnId: pawn.id, fromIndex, toIndex, captured,
             reachedMane, bonusTurn, gameOver: allFinished,
             winnerId: allFinished ? player.id : undefined };
  }
}
