// ============================================================
// BoardConfig — Corrected path generation.
//
// CANONICAL PATH (P1, position 2 = bottom, 5x5):
//   Start: (4,2) bottom-middle
//   Outer (indices 0-15): Goes RIGHT FIRST (east), then north,
//     west, south — anticlockwise from player perspective =
//     clockwise from bird's eye.
//   End of outer: (3,1) = "left of home" from bottom perspective
//
//   Inner (indices 16-23): Enters at (1,1), continues to center
//
//   Center/Mane (index 24): (2,2)
//
// Rotation mapping:
//   Position 2 (bottom): 0 rotations  → start (4,2)
//   Position 3 (left):   1 rotation   → start (2,0)
//   Position 0 (top):    2 rotations  → start (0,2)
//   Position 1 (right):  3 rotations  → start (2,4)
//
// 2-player game: positions [0,2] (top + bottom = opposite)
// ============================================================

import type { Coord } from '../types.js';

export interface BoardDefinition {
  size: number;
  safeCells: ReadonlySet<string>;
  mane: Coord;
  /** Outer paths for each position (0-3) */
  outerPaths: ReadonlyArray<ReadonlyArray<Coord>>;
  /** Shared inner spiral path for all players */
  innerPath: ReadonlyArray<Coord>;
  /** Computed full paths (for backward compatibility) */
  allPaths: ReadonlyArray<ReadonlyArray<Coord>>;
  outerTrackEnd: number;
}

export const coordKey = (c: Coord): string => `${c.row}-${c.col}`;

export function createBoard(size: 5 | 7): BoardDefinition {
  if (size === 5) return create5x5Board();
  if (size === 7) return create7x7Board();
  throw new Error(`Unsupported board size: ${size}`);
}

// ---- Rotation helpers ----
const rotate90cw = (c: Coord, max: number): Coord =>
  ({ row: c.col, col: max - c.row });

function rotatePath(path: Coord[], times: number, max: number): Coord[] {
  let result = [...path];
  for (let i = 0; i < times; i++) result = result.map(c => rotate90cw(c, max));
  return result;
}

// ---- 5x5 Board ----

function buildCanonical5x5(): Coord[] {
  // P1 path (top-middle) from prototype — 1-based converted to 0-based
  // Outer: [1,3]→[1,2]→[1,1]→[2,1]→[3,1]→[4,1]→[5,1]→[5,2]→[5,3]→[5,4]→[5,5]→[4,5]→[3,5]→[2,5]→[1,5]→[1,4]
  // Inner: [2,4]→[3,4]→[4,4]→[4,3]→[4,2]→[3,2]→[2,2]→[2,3]→[3,3]
  return [
    // Outer ring (indices 0-15)
    {row:0,col:2}, // 0  start / top-middle
    {row:0,col:1}, // 1
    {row:0,col:0}, // 2
    {row:1,col:0}, // 3
    {row:2,col:0}, // 4
    {row:3,col:0}, // 5
    {row:4,col:0}, // 6
    {row:4,col:1}, // 7
    {row:4,col:2}, // 8
    {row:4,col:3}, // 9
    {row:4,col:4}, // 10
    {row:3,col:4}, // 11
    {row:2,col:4}, // 12
    {row:1,col:4}, // 13
    {row:0,col:4}, // 14
    {row:0,col:3}, // 15  outward branch point
    // Inner spiral (indices 16-24)
    {row:1,col:3}, // 16  inner entry
    {row:2,col:3}, // 17
    {row:3,col:3}, // 18
    {row:3,col:2}, // 19
    {row:3,col:1}, // 20
    {row:2,col:1}, // 21
    {row:1,col:1}, // 22
    {row:1,col:2}, // 23
    // Mane / Center
    {row:2,col:2}, // 24  goal
  ];
}

function create5x5Board(): BoardDefinition {
  const max = 4;
  const mane: Coord = { row: 2, col: 2 };
  // Safe squares from prototype (5 homes: top, right, bottom, left, center)
  const safeCells = new Set([
    {row:0,col:2}, // top home
    {row:2,col:4}, // right home
    {row:4,col:2}, // bottom home
    {row:2,col:0}, // left home
    {row:2,col:2}, // center goal
  ].map(coordKey));

  const canonical = buildCanonical5x5();
  const outerPaths = [
    rotatePath(canonical.slice(0, 16), 0, max), // position 0 (top): canonical outer
    rotatePath(canonical.slice(0, 16), 1, max), // position 1 (right): 1 rotation
    rotatePath(canonical.slice(0, 16), 2, max), // position 2 (bottom): 2 rotations (mirrored)
    rotatePath(canonical.slice(0, 16), 3, max), // position 3 (left): 3 rotations
  ];
  const canonicalInner = canonical.slice(16, 25);
  const innerPaths = [
    rotatePath(canonicalInner, 0, max),
    rotatePath(canonicalInner, 1, max),
    rotatePath(canonicalInner, 2, max),
    rotatePath(canonicalInner, 3, max),
  ];
  const allPaths = [
    [...outerPaths[0], ...innerPaths[0]],
    [...outerPaths[1], ...innerPaths[1]],
    [...outerPaths[2], ...innerPaths[2]],
    [...outerPaths[3], ...innerPaths[3]],
  ];

  return { size: 5, safeCells, mane, outerPaths, innerPath: canonicalInner, allPaths, outerTrackEnd: 15 };
}

// ---- 7x7 Board ----

function buildCanonical7x7(): Coord[] {
  return [
    // Outer ring (indices 0-23): starts (6,3), goes RIGHT first
    {row:6,col:3},{row:6,col:4},{row:6,col:5},{row:6,col:6},
    {row:5,col:6},{row:4,col:6},{row:3,col:6},{row:2,col:6},{row:1,col:6},{row:0,col:6},
    {row:0,col:5},{row:0,col:4},{row:0,col:3},{row:0,col:2},{row:0,col:1},{row:0,col:0},
    {row:1,col:0},{row:2,col:0},{row:3,col:0},{row:4,col:0},{row:5,col:0},
    {row:6,col:0},{row:6,col:1},{row:6,col:2}, // 23: "left of home"
    // Inner spiral (indices 24-48): enters at (1,1), continuous inward spiral
    {row:1,col:1},{row:2,col:1},{row:3,col:1},{row:4,col:1},{row:5,col:1},
    {row:5,col:2},{row:5,col:3},{row:5,col:4},{row:5,col:5},
    {row:4,col:5},{row:3,col:5},{row:2,col:5},{row:1,col:5},
    {row:1,col:4},{row:1,col:3},{row:1,col:2},
    {row:2,col:2},{row:3,col:2},{row:4,col:2},
    {row:4,col:3},{row:4,col:4},
    {row:3,col:4},{row:2,col:4},{row:2,col:3},
    // Mane / Center (index 48)
    {row:3,col:3},
  ];
}

function create7x7Board(): BoardDefinition {
  const max = 6;
  const mane: Coord = { row: 3, col: 3 };
  const safeCells = new Set([
    {row:0,col:3},{row:3,col:6},{row:6,col:3},{row:3,col:0},{row:3,col:3},
    {row:1,col:1},{row:1,col:5},{row:5,col:1},{row:5,col:5},
  ].map(coordKey));

  const canonical = buildCanonical7x7();
  const outerPaths = [
    rotatePath(canonical.slice(0, 24), 2, max), // position 0 (top): outer only
    rotatePath(canonical.slice(0, 24), 3, max), // position 1 (right): outer only
    rotatePath(canonical.slice(0, 24), 0, max), // position 2 (bottom): outer only
    rotatePath(canonical.slice(0, 24), 1, max), // position 3 (left): outer only
  ];
  const innerPath = canonical.slice(24, 49); // shared inner path (indices 24-48)
  const allPaths = [
    [...outerPaths[0], ...innerPath], // position 0: rotated outer + shared inner
    [...outerPaths[1], ...innerPath], // position 1: rotated outer + shared inner
    [...outerPaths[2], ...innerPath], // position 2: canonical outer + shared inner
    [...outerPaths[3], ...innerPath], // position 3: rotated outer + shared inner
  ];

  return { size: 7, safeCells, mane, outerPaths, innerPath, allPaths, outerTrackEnd: 23 };
}
