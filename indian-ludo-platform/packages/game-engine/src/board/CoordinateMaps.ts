/**
 * CoordinateMaps.ts
 * 
 * LOOKUP TABLES ONLY - converts cell IDs to visual coordinates
 * 
 * CRITICAL: These are used ONLY FOR RENDERING
 * Movement logic NEVER touches these tables
 * 
 * Cell coordinates are determined by the global cell numbering,
 * NOT by player orientation or traversal order
 */

import type { Coord } from '../types.js';

/**
 * 5×5 BOARD — GLOBAL CELL ID TO COORDINATE MAP
 * 
 * Row 0: 10 | 9 | 8 | 7 | 6
 * Row 1: 11 | 18 | 19 | 20 | 5
 * Row 2: 12 | 17 | 24 | 21 | 4
 * Row 3: 13 | 16 | 23 | 22 | 3
 * Row 4: 14 | 15 | 0 | 1 | 2
 */
const CELL_COORDS_5x5: Record<number, Coord> = {
  // Row 0
  10: { row: 0, col: 0 },
  9: { row: 0, col: 1 },
  8: { row: 0, col: 2 },
  7: { row: 0, col: 3 },
  6: { row: 0, col: 4 },

  // Row 1
  11: { row: 1, col: 0 },
  18: { row: 1, col: 1 },
  19: { row: 1, col: 2 },
  20: { row: 1, col: 3 },
  5: { row: 1, col: 4 },

  // Row 2
  12: { row: 2, col: 0 },
  17: { row: 2, col: 1 },
  24: { row: 2, col: 2 }, // Goal
  21: { row: 2, col: 3 },
  4: { row: 2, col: 4 },

  // Row 3
  13: { row: 3, col: 0 },
  16: { row: 3, col: 1 },
  23: { row: 3, col: 2 },
  22: { row: 3, col: 3 },
  3: { row: 3, col: 4 },

  // Row 4
  14: { row: 4, col: 0 },
  15: { row: 4, col: 1 },
  0: { row: 4, col: 2 }, // Bottom home
  1: { row: 4, col: 3 },
  2: { row: 4, col: 4 },
};

/**
 * 7×7 BOARD — GLOBAL CELL ID TO COORDINATE MAP
 * 
 * Row 0: 15 | 14 | 13 | 12 | 11 | 10 | 9
 * Row 1: 16 | 28 | 29 | 30 | 31 | 32 | 8
 * Row 2: 17 | 27 | 42 | 43 | 44 | 33 | 7
 * Row 3: 18 | 26 | 41 | 48 | 45 | 34 | 6
 * Row 4: 19 | 25 | 40 | 47 | 46 | 35 | 5
 * Row 5: 20 | 24 | 39 | 38 | 37 | 36 | 4
 * Row 6: 21 | 22 | 23 | 0 | 1 | 2 | 3
 */
const CELL_COORDS_7x7: Record<number, Coord> = {
  // Row 0
  15: { row: 0, col: 0 },
  14: { row: 0, col: 1 },
  13: { row: 0, col: 2 },
  12: { row: 0, col: 3 },
  11: { row: 0, col: 4 },
  10: { row: 0, col: 5 },
  9: { row: 0, col: 6 },

  // Row 1
  16: { row: 1, col: 0 },
  28: { row: 1, col: 1 },
  29: { row: 1, col: 2 },
  30: { row: 1, col: 3 },
  31: { row: 1, col: 4 },
  32: { row: 1, col: 5 },
  8: { row: 1, col: 6 },

  // Row 2
  17: { row: 2, col: 0 },
  27: { row: 2, col: 1 },
  42: { row: 2, col: 2 },
  43: { row: 2, col: 3 },
  44: { row: 2, col: 4 },
  33: { row: 2, col: 5 },
  7: { row: 2, col: 6 },

  // Row 3
  18: { row: 3, col: 0 },
  26: { row: 3, col: 1 },
  41: { row: 3, col: 2 },
  48: { row: 3, col: 3 }, // Goal
  45: { row: 3, col: 4 },
  34: { row: 3, col: 5 },
  6: { row: 3, col: 6 },

  // Row 4
  19: { row: 4, col: 0 },
  25: { row: 4, col: 1 },
  40: { row: 4, col: 2 },
  47: { row: 4, col: 3 },
  46: { row: 4, col: 4 },
  35: { row: 4, col: 5 },
  5: { row: 4, col: 6 },

  // Row 5
  20: { row: 5, col: 0 },
  24: { row: 5, col: 1 },
  39: { row: 5, col: 2 },
  38: { row: 5, col: 3 },
  37: { row: 5, col: 4 },
  36: { row: 5, col: 5 },
  4: { row: 5, col: 6 },

  // Row 6
  21: { row: 6, col: 0 },
  22: { row: 6, col: 1 },
  23: { row: 6, col: 2 },
  0: { row: 6, col: 3 }, // Bottom home
  1: { row: 6, col: 4 },
  2: { row: 6, col: 5 },
  3: { row: 6, col: 6 },
};

/**
 * Get coordinate for a cell ID on a specific board
 * 
 * RENDERING ONLY - Never call during movement logic
 */
export function getCellCoord(cellId: number, boardSize: 5 | 7): Coord {
  const map = boardSize === 5 ? CELL_COORDS_5x5 : CELL_COORDS_7x7;
  const coord = map[cellId];
  if (!coord) {
    throw new Error(
      `Invalid cell ID ${cellId} for ${boardSize}×${boardSize} board`,
    );
  }
  return coord;
}

/**
 * Get all coordinates for a board size (for rendering grid)
 */
export function getAllCellCoords(boardSize: 5 | 7): Record<number, Coord> {
  return boardSize === 5 ? CELL_COORDS_5x5 : CELL_COORDS_7x7;
}

/**
 * Safe cell IDs (cannot be captured)
 */
export const SAFE_CELLS_5x5 = new Set([0, 4, 8, 12, 24]);
export const SAFE_CELLS_7x7 = new Set([
  0, 6, 12, 18, 24, 28, 32, 36, 48,
]);

export function getSafeCells(boardSize: 5 | 7): Set<number> {
  return boardSize === 5 ? SAFE_CELLS_5x5 : SAFE_CELLS_7x7;
}

/**
 * Home cells for each player (indexed by playerId)
 */
export const HOME_CELLS_5x5: Record<number, number> = {
  0: 0, // Bottom
  1: 8, // Top
  2: 12, // Left
  3: 4,  // Right
};

export const HOME_CELLS_7x7: Record<number, number> = {
  0: 0,  // Bottom
  1: 12, // Top
  2: 18, // Left
  3: 6,  // Right
};

export function getHomeCell(
  playerId: number,
  boardSize: 5 | 7,
): number {
  const homes = boardSize === 5 ? HOME_CELLS_5x5 : HOME_CELLS_7x7;
  return homes[playerId] ?? 0;
}
