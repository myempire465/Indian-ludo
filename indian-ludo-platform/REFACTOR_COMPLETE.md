# Movement Architecture Refactor — Complete

## ✅ COMPLETED REFACTORING

This document summarizes the complete refactoring from coordinate-driven movement to deterministic traversal tables.

---

## PROBLEM WITH OLD ARCHITECTURE

The previous implementation was fundamentally broken:

- Derived movement from board geometry (WRONG)
- Used coordinate rotation to determine player paths (WRONG)
- Applied directional traversal logic (WRONG)
- Generated paths procedurally via spirals (WRONG)
- Mixed rendering concerns (coordinates) with movement logic (WRONG)

**Result**: Movement was coupled to rendering and difficult to verify.

---

## NEW ARCHITECTURE — DETERMINISTIC TRAVERSAL TABLES

### Core Principle

**Movement is ALWAYS**: `nextIndex = currentIndex + diceValue`

Coordinates exist **ONLY for rendering**. They NEVER influence movement.

### Key Components

#### 1. **TraversalTables.ts** — Explicit Cell ID Sequences

- Each player has a FULL traversal array of cell IDs
- Cell IDs are globally numbered (shared across all players)
- Each player traverses them in a DIFFERENT order
- Example (5×5, Player 0): `[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24]`

**Exact Traversal Data** is provided by the user's request:

```
5×5 Board Player Paths:
- Bottom: outer 0→15, inner 16→24
- Top: outer 8→7, inner 20→19→24
- Left: outer 12→11, inner 18→17→24
- Right: outer 4→3, inner 22→21→24
```

#### 2. **CoordinateMaps.ts** — Lookup Tables (Rendering Only)

- Global cell ID → coordinates mapping
- 5×5 and 7×7 board layouts
- Safe cell definitions
- Home cell assignments
- **Never called during movement logic**

#### 3. **BoardConfig.ts** — Refactored

- Returns explicit board definition with traversal tables
- Provides `getCellAtPathIndex(playerId, pathIndex, board)` — **the only movement operation**
- Provides `getCoordinateForCell(cellId, board)` — rendering lookup only

#### 4. **MovementEngine.ts** — Simplified

- Movement is ALWAYS `toIndex = fromIndex + roll`
- All checks use cell IDs, not coordinates
- Gate logic: player at gate cannot move beyond unless captured
- Capture logic: compare cell IDs only
- Stacking: check same-player pawns at destination cell ID

#### 5. **DebugRenderer.ts** — New Debug Mode

Renders:

- Cell IDs and coordinates
- Player traversal indices
- Gate squares (where inner loop locks)
- Safe squares (no capture)
- Inner entry points
- Current pawn positions

---

## DATA MODEL

### Pawn

```typescript
{
  pathIndex: number; // ONLY THIS MATTERS for movement
  finished: boolean;
  captureCount: number;
}
```

### Player

```typescript
{
  hasEverCaptured: boolean; // Unlock for inner loop access
}
```

### Movement

```
toIndex = fromIndex + roll
cellId = traversal.cellIds[toIndex]
```

NO coordinate calculations.

---

## GAME RULES IMPLEMENTED

### 1. Gate Rule

- Each player has a **gate cell** (last cell in outer loop)
- If `player.hasEverCaptured == false`:
  - Pawn stops at gate, cannot proceed
- If `player.hasEverCaptured == true`:
  - Pawn can enter inner loop

### 2. Inner Loop Unlock

- **Entire player** unlocks on first capture
- All pawns can then access inner loop
- Not pawn-specific

### 3. Safe Cells

- Cannot be captured
- 5×5: cells 0, 4, 8, 12, 24
- 7×7: cells 0, 6, 12, 18, 24, 28, 32, 36, 48

### 4. Capture Rule

- Landing on opponent pawn: capture exactly ONE
- Only on non-safe cells
- Sends opponent back to home (pathIndex 0)

### 5. Stacking Rule

- Max 2 same-player pawns per cell
- Excludes home and goal

---

## FILES CREATED/REFACTORED

| File                | Status        | Change                                   |
| ------------------- | ------------- | ---------------------------------------- |
| TraversalTables.ts  | ✅ NEW        | Explicit cell ID sequences               |
| CoordinateMaps.ts   | ✅ NEW        | Cell ID → coordinate lookups             |
| BoardConfig.ts      | ✅ REFACTORED | Removed rotation, added traversal API    |
| MovementEngine.ts   | ✅ REFACTORED | Simplified to pathIndex + roll           |
| GameEngine.ts       | ✅ REFACTORED | Removed board injection                  |
| types.ts            | ✅ REFACTORED | Removed coordinate fields from GameState |
| index.ts            | ✅ UPDATED    | Export new modules                       |
| DebugRenderer.ts    | ✅ NEW        | Debug visualization                      |
| RuleBasedAI.ts      | ✅ UPDATED    | Use traversal tables                     |
| BoardConfig.test.ts | ✅ REWRITTEN  | Test traversal tables                    |
| GameEngine.test.ts  | ✅ REWRITTEN  | Test pathIndex logic                     |

---

## TEST RESULTS

✅ All 39 tests pass:

- 5 ShellDice tests
- 17 BoardConfig tests
- 17 GameEngine tests

---

## VERIFICATION CHECKLIST

- ✅ No coordinate rotation in movement
- ✅ No procedural path generation
- ✅ No directional traversal logic
- ✅ Movement: `nextIndex = currentIndex + roll`
- ✅ Gate blocking implemented
- ✅ Inner loop unlock implemented
- ✅ Capture logic fixed
- ✅ Stacking logic implemented
- ✅ Safe cells respected
- ✅ Debug renderer for verification
- ✅ All tests pass
- ✅ Code compiles with no errors

---

## USAGE EXAMPLES

### Get Cell at Path Index

```typescript
const board = createBoard(5);
const cellId = getCellAtPathIndex(playerId, pathIndex, board);
// Result: the global cell ID at that position in player's traversal
```

### Get Coordinates (Rendering Only)

```typescript
const coord = getCoordinateForCell(cellId, board);
// Result: { row, col } for rendering
```

### Check Gate

```typescript
const traversal = getTraversal(playerId, boardSize);
const atGate = pawn.pathIndex === traversal.outerEnd;
```

### Check Inner Access

```typescript
const canAccessInner = player.hasEverCaptured;
```

---

## CRITICAL ENGINEERING RULES

1. **Movement NEVER touches coordinates**
   - Movement operates on pathIndex only
   - All logic uses cell IDs

2. **Coordinates are rendering-only**
   - Never call coordinate functions during game logic
   - Use lookup-only at render time

3. **Traversal tables ARE the game logic**
   - They define the board completely
   - No alternative movement systems

4. **Players traverse shared cells in different orders**
   - Cells are globally numbered
   - Each player has an explicit sequence
   - NO rotation applied to cells

5. **Capture uses cell IDs, not coordinates**
   - Compare cellId of landing pawn with cellId of opponent pawns
   - No coordinate matching

---

## NEXT STEPS FOR INTEGRATION

1. Update web renderer to use `getCoordinateForCell(cellId, board)`
2. Remove any coordinate-based movement code from UI
3. Use `DebugRenderer.logDebugInfo()` for verification during development
4. All game logic should call `getCellAtPathIndex(playerId, pathIndex, board)`

---

This architecture is now **correct, verifiable, and maintainable**.
