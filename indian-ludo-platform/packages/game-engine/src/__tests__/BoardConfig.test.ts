import { describe, it, expect } from 'vitest';
import { createBoard, getCellAtPathIndex, getCoordinateForCell } from '../board/BoardConfig.js';
import { getTraversal } from '../board/TraversalTables.js';

describe('BoardConfig 5x5', () => {
  const board = createBoard(5);

  it('has traversal tables for all 4 players', () => {
    expect(board.traversals[0]).toBeDefined();
    expect(board.traversals[1]).toBeDefined();
    expect(board.traversals[2]).toBeDefined();
    expect(board.traversals[3]).toBeDefined();
  });

  it('player 0 (bottom) traversal starts at cell 0', () => {
    const trav = getTraversal(0, 5);
    expect(trav.cellIds[0]).toBe(0);
  });

  it('player 0 outer loop is correct', () => {
    const trav = getTraversal(0, 5);
    const outer = trav.cellIds.slice(0, trav.outerEnd + 1);
    expect(outer).toEqual([
      0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15,
    ]);
  });

  it('player 0 inner loop is correct', () => {
    const trav = getTraversal(0, 5);
    const inner = trav.cellIds.slice(trav.outerEnd + 1);
    expect(inner).toEqual([16, 17, 18, 19, 20, 21, 22, 23, 24]);
  });

  it('player 0 has correct gate at 15', () => {
    const trav = getTraversal(0, 5);
    expect(trav.gateCell).toBe(15);
  });

  it('player 0 has correct inner entry at 16', () => {
    const trav = getTraversal(0, 5);
    expect(trav.innerEntry).toBe(16);
  });

  it('player 0 has correct goal at 24', () => {
    const trav = getTraversal(0, 5);
    expect(trav.goal).toBe(24);
  });

  it('all players have 25 cells total', () => {
    for (let pid = 0; pid < 4; pid++) {
      const trav = getTraversal(pid as any, 5);
      expect(trav.cellIds.length).toBe(25);
    }
  });

  it('safe cells include homes and goal', () => {
    expect(board.safeCells.has(0)).toBe(true); // bottom home
    expect(board.safeCells.has(4)).toBe(true); // right home
    expect(board.safeCells.has(8)).toBe(true); // top home
    expect(board.safeCells.has(12)).toBe(true); // left home
    expect(board.safeCells.has(24)).toBe(true); // goal
  });

  it('coordinate lookup works for all cells', () => {
    for (let cellId = 0; cellId < 25; cellId++) {
      const coord = getCoordinateForCell(cellId, board);
      expect(coord).toHaveProperty('row');
      expect(coord).toHaveProperty('col');
      expect(coord.row).toBeGreaterThanOrEqual(0);
      expect(coord.row).toBeLessThanOrEqual(4);
      expect(coord.col).toBeGreaterThanOrEqual(0);
      expect(coord.col).toBeLessThanOrEqual(4);
    }
  });

  it('getCellAtPathIndex returns correct cell IDs', () => {
    const trav = getTraversal(0, 5);
    expect(getCellAtPathIndex(0 as any, 0, board)).toBe(0);
    expect(getCellAtPathIndex(0 as any, 1, board)).toBe(1);
    expect(getCellAtPathIndex(0 as any, 15, board)).toBe(15);
    expect(getCellAtPathIndex(0 as any, 16, board)).toBe(16);
    expect(getCellAtPathIndex(0 as any, 24, board)).toBe(24);
  });

  it('movement is pathIndex + roll', () => {
    // Player at index 5, rolls 3
    const nextIndex = 5 + 3;
    expect(nextIndex).toBe(8);
    
    // Get cell at those indices
    const cellAt5 = getCellAtPathIndex(0 as any, 5, board);
    const cellAt8 = getCellAtPathIndex(0 as any, 8, board);
    
    // Should be cells 5 and 8 respectively
    expect(cellAt5).toBe(5);
    expect(cellAt8).toBe(8);
  });
});

describe('BoardConfig 7x7', () => {
  const board = createBoard(7);

  it('has traversal tables for all 4 players', () => {
    expect(board.traversals[0]).toBeDefined();
    expect(board.traversals[1]).toBeDefined();
    expect(board.traversals[2]).toBeDefined();
    expect(board.traversals[3]).toBeDefined();
  });

  it('all players have 49 cells total', () => {
    for (let pid = 0; pid < 4; pid++) {
      const trav = getTraversal(pid as any, 7);
      expect(trav.cellIds.length).toBe(49);
    }
  });

  it('player 0 outer track ends at cell 23', () => {
    const trav = getTraversal(0, 7);
    expect(trav.outerEnd).toBe(23);
  });

  it('player 1 (top) has explicit canonical inner loops', () => {
    const trav = getTraversal(1, 7);
    expect(trav.cellIds.slice(24, 40)).toEqual([
      32, 33, 34, 35, 36, 37, 38, 39,
      24, 25, 26, 27, 28, 29, 30, 31,
    ]);
    expect(trav.cellIds.slice(40, 48)).toEqual([
      44, 45, 46, 47, 40, 41, 42, 43,
    ]);
  });

  it('player 2 (right) has explicit canonical inner loops', () => {
    const trav = getTraversal(2, 7);
    expect(trav.cellIds.slice(24, 40)).toEqual([
      36, 37, 38, 39, 24, 25, 26, 27,
      28, 29, 30, 31, 32, 33, 34, 35,
    ]);
    expect(trav.cellIds.slice(40, 48)).toEqual([
      46, 47, 40, 41, 42, 43, 44, 45,
    ]);
  });

  it('player 3 (left) has explicit canonical inner loops', () => {
    const trav = getTraversal(3, 7);
    expect(trav.cellIds.slice(24, 40)).toEqual([
      28, 29, 30, 31, 32, 33, 34, 35,
      36, 37, 38, 39, 24, 25, 26, 27,
    ]);
    expect(trav.cellIds.slice(40, 48)).toEqual([
      42, 43, 44, 45, 46, 47, 40, 41,
    ]);
  });

  it('safe cells include homes and inner safe squares', () => {
    expect(board.safeCells.has(0)).toBe(true); // bottom home
    expect(board.safeCells.has(6)).toBe(true); // right home
    expect(board.safeCells.has(12)).toBe(true); // top home
    expect(board.safeCells.has(18)).toBe(true); // left home
    expect(board.safeCells.has(48)).toBe(true); // goal
  });

  it('coordinate lookup works for all cells', () => {
    for (let cellId = 0; cellId < 49; cellId++) {
      const coord = getCoordinateForCell(cellId, board);
      expect(coord).toHaveProperty('row');
      expect(coord).toHaveProperty('col');
      expect(coord.row).toBeGreaterThanOrEqual(0);
      expect(coord.row).toBeLessThanOrEqual(6);
      expect(coord.col).toBeGreaterThanOrEqual(0);
      expect(coord.col).toBeLessThanOrEqual(6);
    }
  });
});
