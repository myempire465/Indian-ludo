/**
 * MovementEngine — REFACTORED for deterministic path-index movement
 * 
 * CORE PRINCIPLE: Movement is ALWAYS pathIndex + roll
 * 
 * NO coordinate calculations
 * NO geometry-based logic
 * NO directional traversal
 * 
 * Only:
 * 1. Check bounds
 * 2. Check gate (inner access)
 * 3. Check stacking (same-player pawns)
 * 4. Check captures (using CELL IDs, not coordinates)
 */

import type { GameState, MoveResult } from '../types.js';
import { getTraversal, isAtGate } from '../board/TraversalTables.js';
import { getSafeCells } from '../board/CoordinateMaps.js';

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(`Movement validation failed: ${message}`);
}

function assertRollValue(rollValue: number): void {
  assert(Number.isInteger(rollValue), 'roll value must be an integer');
  assert(rollValue > 0, 'roll value must be greater than zero');
}

export class MovementEngine {
  static canPawnMove(
    state: GameState,
    pawnIndex: number,
    rollValue: number,
  ): boolean {
    const player = state.players[state.currentPlayerId];
    const pawn = player.pawns[pawnIndex];

    if (!pawn) return false;
    if (pawn.finished) return false;
    assertRollValue(rollValue);

    const traversal = getTraversal(player.position as any, state.config.boardSize);
    const currentIndex = pawn.pathIndex;
    const destIndex = currentIndex + rollValue;

    // Destination must stay inside the traversal path
    if (destIndex >= traversal.cellIds.length) {
      return false;
    }

    // Gate blocking and unlock rules
    if (
      destIndex > traversal.outerEnd &&
      !player.hasEverCaptured
    ) {
      return false;
    }

    // Check stacking rule (max 2 same-player pawns per cell, excluding home and goal)
    if (destIndex !== 0 && destIndex !== traversal.cellIds.length - 1) {
      const destCellId = traversal.cellIds[destIndex];
      const samePlayerCount = player.pawns.filter((p) => {
        if (p.id === pawn.id || p.finished) return false;
        const pCellId = traversal.cellIds[p.pathIndex];
        return pCellId === destCellId;
      }).length;

      if (samePlayerCount >= 2) {
        return false;
      }
    }

    return true;
  }

  static computeMove(
    state: GameState,
    pawnIndex: number,
  ): Omit<MoveResult, 'consecutiveBonusCancel'> {
    const roll = state.lastRoll;
    assert(roll, 'computeMove requires an active pending roll');
    assertRollValue(roll.value);

    const player = state.players[state.currentPlayerId];
    const pawn = player.pawns[pawnIndex];
    assert(pawn, 'pawn index is invalid');
    assert(!pawn.finished, 'cannot compute move for finished pawn');

    if (!this.canPawnMove(state, pawnIndex, roll.value)) {
      throw new Error('Invalid move: pawn cannot legally move with the current roll');
    }

    const traversal = getTraversal(player.position as any, state.config.boardSize);
    const safeCells = getSafeCells(state.config.boardSize);

    const fromIndex = pawn.pathIndex;
    const toIndex = fromIndex + roll.value;

    assert(toIndex < traversal.cellIds.length, 'move destination exceeds traversal length');

    const destCellId = traversal.cellIds[toIndex];
    const reachedGoal = toIndex === traversal.cellIds.length - 1;

    const captured: string[] = [];
    if (!reachedGoal && !safeCells.has(destCellId)) {
      outer: for (const opponent of state.players) {
        if (opponent.id === player.id) continue;
        const oppTraversal = getTraversal(opponent.position as any, state.config.boardSize);

        for (const oppPawn of opponent.pawns) {
          if (oppPawn.finished) continue;
          const oppCellId = oppTraversal.cellIds[oppPawn.pathIndex];
          if (oppCellId === destCellId) {
            captured.push(oppPawn.id);
            break outer;
          }
        }
      }
    }

    const bonusTurn = roll.bonusTurn || reachedGoal || captured.length > 0;
    const allFinished = player.finished + (reachedGoal ? 1 : 0) === 4;

    return {
      pawnId: pawn.id,
      fromIndex,
      toIndex,
      captured,
      reachedMane: reachedGoal,
      bonusTurn,
      gameOver: allFinished,
      winnerId: allFinished ? player.id : undefined,
    };
  }
}
