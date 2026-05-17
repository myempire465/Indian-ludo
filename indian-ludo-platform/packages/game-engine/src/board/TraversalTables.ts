/**
 * TraversalTables.ts
 * 
 * Defines EXPLICIT cell ID traversal sequences for each player.
 * 
 * CRITICAL ARCHITECTURE:
 * - Board cells are GLOBALLY NUMBERED (shared across all players)
 * - Each player traverses them in a DIFFERENT ORDER
 * - Movement: nextIndex = currentIndex + roll
 * - NO coordinate calculations during movement
 * - Coordinates are lookup-only (rendering only)
 */

export type PlayerId = 0 | 1 | 2 | 3;

/**
 * Traversal sequence for a single player.
 * 
 * Structure:
 * [0..outerLength-1]: outer loop cells
 * [outerLength...outerLength+innerLength-1]: inner loop cells
 * [last]: goal/mane cell
 */
export interface PlayerTraversal {
  /** Global cell IDs in traversal order */
  cellIds: readonly number[];
  /** Index where outer loop ends (last outer cell) */
  outerEnd: number;
  /** Cell ID of the gate where inner entry happens */
  gateCell: number;
  /** Cell ID where inner loop begins */
  innerEntry: number;
  /** Cell ID of goal/mane */
  goal: number;
}

// ====================================
// 5×5 BOARD TRAVERSALS
// ====================================

export const TRAVERSALS_5x5: Record<PlayerId, PlayerTraversal> = {
  // BOTTOM PLAYER (position 2)
  0: {
    cellIds: [
      // Outer: 0→1→2→3→4→5→6→7→8→9→10→11→12→13→14→15
      0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15,
      // Inner: 16→17→18→19→20→21→22→23→24
      16, 17, 18, 19, 20, 21, 22, 23, 24,
    ],
    outerEnd: 15,
    gateCell: 15,
    innerEntry: 16,
    goal: 24,
  },

  // TOP PLAYER (position 0)
  1: {
    cellIds: [
      // Outer: 8→9→10→11→12→13→14→15→0→1→2→3→4→5→6→7
      8, 9, 10, 11, 12, 13, 14, 15, 0, 1, 2, 3, 4, 5, 6, 7,
      // Inner: 20→21→22→23→16→17→18→19→24
      20, 21, 22, 23, 16, 17, 18, 19, 24,
    ],
    outerEnd: 15,
    gateCell: 7,
    innerEntry: 20,
    goal: 24,
  },

  // LEFT PLAYER (position 3)
  2: {
    cellIds: [
      // Outer: 12→13→14→15→0→1→2→3→4→5→6→7→8→9→10→11
      12, 13, 14, 15, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11,
      // Inner: 18→19→20→21→22→23→16→17→24
      18, 19, 20, 21, 22, 23, 16, 17, 24,
    ],
    outerEnd: 15,
    gateCell: 11,
    innerEntry: 18,
    goal: 24,
  },

  // RIGHT PLAYER (position 1)
  3: {
    cellIds: [
      // Outer: 4→5→6→7→8→9→10→11→12→13→14→15→0→1→2→3
      4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 0, 1, 2, 3,
      // Inner: 22→23→16→17→18→19→20→21→24
      22, 23, 16, 17, 18, 19, 20, 21, 24,
    ],
    outerEnd: 15,
    gateCell: 3,
    innerEntry: 22,
    goal: 24,
  },
};

// ====================================
// 7×7 BOARD TRAVERSALS
// ====================================

export const TRAVERSALS_7x7: Record<PlayerId, PlayerTraversal> = {
  // BOTTOM PLAYER (position 2)
  0: {
    cellIds: [
      // Outer: 0→1→2→...→23 (24 cells)
      0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15,
      16, 17, 18, 19, 20, 21, 22, 23,
      // Inner: 24→25→...→47 (24 cells)
      24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36,
      37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47,
      // Goal
      48,
    ],
    outerEnd: 23,
    gateCell: 23,
    innerEntry: 24,
    goal: 48,
  },

  // TOP PLAYER (position 0)
  1: {
    cellIds: [
      // Outer (rotated): start at 12, go backwards through top
      12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 0, 1,
      2, 3, 4, 5, 6, 7, 8, 9, 10, 11,
      // Inner loop 1
      32, 33, 34, 35, 36, 37, 38, 39, 24, 25, 26, 27, 28, 29,
      30, 31,
      // Inner loop 2
      44, 45, 46, 47, 40, 41, 42, 43,
      // Goal
      48,
    ],
    outerEnd: 23,
    gateCell: 11,
    innerEntry: 36,
    goal: 48,
  },

  // RIGHT PLAYER (position 1)
  2: {
    cellIds: [
      // Outer (rotated): start at 6, go backwards
      6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19,
      20, 21, 22, 23, 0, 1, 2, 3, 4, 5,
      // Inner loop 1
      36, 37, 38, 39, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33,
      34, 35,
      // Inner loop 2
      46, 47, 40, 41, 42, 43, 44, 45,
      // Goal
      48,
    ],
    outerEnd: 23,
    gateCell: 5,
    innerEntry: 30,
    goal: 48,
  },

  // LEFT PLAYER (position 3)
  3: {
    cellIds: [
      // Outer (rotated): start at 18, go backwards
      18, 19, 20, 21, 22, 23, 0, 1, 2, 3, 4, 5, 6, 7,
      8, 9, 10, 11, 12, 13, 14, 15, 16, 17,
      // Inner loop 1
      28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 24, 25,
      26, 27,
      // Inner loop 2
      42, 43, 44, 45, 46, 47, 40, 41,
      // Goal
      48,
    ],
    outerEnd: 23,
    gateCell: 17,
    innerEntry: 42,
    goal: 48,
  },
};

/**
 * Get traversal for a player on a given board size
 */
export function getTraversal(
  playerId: PlayerId,
  boardSize: 5 | 7,
): PlayerTraversal {
  if (boardSize === 5) return TRAVERSALS_5x5[playerId];
  if (boardSize === 7) return TRAVERSALS_7x7[playerId];
  throw new Error(`Unsupported board size: ${boardSize}`);
}

/**
 * Check if a player can access inner loop
 */
export function canAccessInner(
  pathIndex: number,
  traversal: PlayerTraversal,
  hasEverCaptured: boolean,
): boolean {
  if (!hasEverCaptured) {
    // Can only reach gate, not beyond
    return pathIndex <= traversal.outerEnd;
  }
  // Can access full path
  return true;
}

/**
 * Get gate index for a player
 */
export function getGateIndex(traversal: PlayerTraversal): number {
  return traversal.outerEnd;
}

/**
 * Check if pawn is at gate
 */
export function isAtGate(
  pathIndex: number,
  traversal: PlayerTraversal,
): boolean {
  return pathIndex === getGateIndex(traversal);
}
