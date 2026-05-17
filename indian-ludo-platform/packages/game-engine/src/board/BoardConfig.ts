/**
 * BoardConfig — REFACTORED for deterministic traversal tables
 * 
 * CORE PRINCIPLE:
 * - Board has GLOBAL cell IDs
 * - Coordinates are LOOKUP ONLY (rendering)
 * - Movement NEVER touches coordinates
 * - Each player has explicit traversal sequence
 * 
 * The old coordinate-rotation system is COMPLETELY REMOVED.
 */

import type { Coord, PlayerId } from '../types.js';
import {
  TRAVERSALS_5x5,
  TRAVERSALS_7x7,
  getTraversal,
  type PlayerTraversal,
} from './TraversalTables.js';
import {
  getCellCoord,
  getSafeCells,
  getAllCellCoords,
  getHomeCell,
} from './CoordinateMaps.js';

export interface BoardDefinition {
  size: 5 | 7;
  /** Explicit traversal table for each player */
  traversals: Record<PlayerId, PlayerTraversal>;
  /** Safe cell IDs (cannot be captured) */
  safeCells: ReadonlySet<number>;
  /** Home cell ID for each player */
  homes: Record<PlayerId, number>;
  /** Global cell ID → coordinates (RENDERING ONLY) */
  cellCoordinates: Record<number, Coord>;
}

export const coordKey = (c: Coord): string => `${c.row}-${c.col}`;

/**
 * Create board definition with explicit traversal tables
 * 
 * NO rotation, NO procedural generation
 * ONLY explicit cell ID sequences
 */
export function createBoard(size: 5 | 7): BoardDefinition {
  const traversals =
    size === 5
      ? (TRAVERSALS_5x5 as Record<PlayerId, PlayerTraversal>)
      : (TRAVERSALS_7x7 as Record<PlayerId, PlayerTraversal>);

  const safeCells = getSafeCells(size);
  const homes: Record<PlayerId, number> = {
    0: getHomeCell(0, size),
    1: getHomeCell(1, size),
    2: getHomeCell(2, size),
    3: getHomeCell(3, size),
  };

  const cellCoordinates = getAllCellCoords(size);

  return {
    size,
    traversals,
    safeCells,
    homes,
    cellCoordinates,
  };
}

/**
 * Get the cell ID at a specific path index for a player
 * 
 * This is the ONLY operation that matters for movement:
 * nextCellId = getCellAtPathIndex(playerId, pathIndex + roll, board)
 */
export function getCellAtPathIndex(
  playerId: PlayerId,
  pathIndex: number,
  board: BoardDefinition,
): number {
  const traversal = getTraversal(playerId, board.size);
  if (pathIndex < 0 || pathIndex >= traversal.cellIds.length) {
    throw new Error(
      `Path index ${pathIndex} out of bounds for player ${playerId}`,
    );
  }
  return traversal.cellIds[pathIndex];
}

/**
 * Get coordinate for rendering (LOOKUP ONLY)
 * Never use during movement logic
 */
export function getCoordinateForCell(
  cellId: number,
  board: BoardDefinition,
): Coord {
  const coord = board.cellCoordinates[cellId];
  if (!coord) {
    throw new Error(
      `Invalid cell ID ${cellId} for ${board.size}×${board.size} board`,
    );
  }
  return coord;
}
