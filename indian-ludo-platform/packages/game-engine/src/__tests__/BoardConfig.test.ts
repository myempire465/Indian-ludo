import { describe, it, expect } from 'vitest';
import { createBoard, coordKey } from '../board/BoardConfig.js';

describe('BoardConfig 5x5', () => {
  const board = createBoard(5);

  it('generates 4 positional paths each with 25 cells', () => {
    board.allPaths.forEach((path, i) => {
      expect(path.length, `pos ${i}`).toBe(25);
    });
  });

  it('position 0 (top) starts at (0,2) canonical from prototype', () => {
    expect(board.allPaths[0][0]).toEqual({ row:0, col:2 });
    expect(board.allPaths[0][1]).toEqual({ row:0, col:1 }); // next in canonical
  });

  it('position 1 (right) starts at (2,4) rotated once from prototype', () => {
    expect(board.allPaths[1][0]).toEqual({ row:2, col:4 });
  });

  it('position 2 (bottom) starts at (4,2) rotated twice (mirrored) from prototype', () => {
    expect(board.allPaths[2][0]).toEqual({ row:4, col:2 });
  });

  it('position 3 (left) starts at (2,0) rotated thrice from prototype', () => {
    expect(board.allPaths[3][0]).toEqual({ row:2, col:0 });
  });

  it('all paths end at center Mane (2,2)', () => {
    board.allPaths.forEach((path, i) => {
      expect(path[path.length - 1], `pos ${i} mane`).toEqual({ row:2, col:2 });
    });
  });

  it('outer track ends at index 15', () => {
    expect(board.outerTrackEnd).toBe(15);
  });

  it('outer end (index 15) is (0,3) for pos 0 = transition branch point', () => {
    expect(board.allPaths[0][15]).toEqual({ row:0, col:3 });
  });

  it('inner entry (index 16) is (1,3) for pos 0 from prototype', () => {
    expect(board.allPaths[0][16]).toEqual({ row:1, col:3 });
  });

  it('all paths valid coordinates 0..4', () => {
    board.allPaths.forEach(path => path.forEach(c => {
      expect(c.row).toBeGreaterThanOrEqual(0);
      expect(c.row).toBeLessThanOrEqual(4);
    }));
  });

  it('safe cells include all 4 start squares + mane', () => {
    expect(board.safeCells.has('0-2')).toBe(true);
    expect(board.safeCells.has('2-4')).toBe(true);
    expect(board.safeCells.has('4-2')).toBe(true);
    expect(board.safeCells.has('2-0')).toBe(true);
    expect(board.safeCells.has('2-2')).toBe(true);
  });
});

describe('BoardConfig 7x7', () => {
  const board = createBoard(7);
  it('generates 4 positional paths each with 49 cells', () => {
    board.allPaths.forEach((path, i) => {
      expect(path.length, `pos ${i}`).toBe(49);
    });
  });
  it('position 0 starts at (0,3) and goes left to (0,2)', () => {
    expect(board.allPaths[0][0]).toEqual({ row:0, col:3 });
    expect(board.allPaths[0][1]).toEqual({ row:0, col:2 });
  });
  it('all 7x7 paths end at center (3,3)', () => {
    board.allPaths.forEach(path => {
      expect(path[path.length-1]).toEqual({ row:3, col:3 });
    });
  });
});
