# Integration Guide — Web Renderer

This guide shows how to integrate the refactored movement architecture with the web renderer.

---

## Key Principle

**Movement logic never touches coordinates.**

Only the renderer converts cell IDs to coordinates.

---

## Web Renderer Integration

### 1. Create Board Component

The web app needs to:

1. Get the board definition
2. Render cells at coordinates
3. Render pawns based on pathIndex

```typescript
import {
  GameEngine,
  getCoordinateForCell,
  getCellAtPathIndex,
  getTraversal,
} from "@ludo/game-engine";

const engine = new GameEngine(config);
const board = engine.getBoard();

// Render board cells
for (const [cellId, coord] of Object.entries(board.cellCoordinates)) {
  drawCell(cellId, coord.row, coord.col);

  // Mark safe cells
  if (board.safeCells.has(Number(cellId))) {
    markSafe(coord.row, coord.col);
  }
}
```

### 2. Render Pawns

Pawns should be positioned based on their **cellId**, not pathIndex:

```typescript
function renderPawns() {
  for (const player of gameState.players) {
    for (const pawn of player.pawns) {
      if (pawn.finished) continue;

      // Get cell ID at current path index
      const traversal = getTraversal(player.id, gameState.config.boardSize);
      const cellId = traversal.cellIds[pawn.pathIndex];

      // Get coordinates for rendering
      const coord = getCoordinateForCell(cellId, board);

      // Draw pawn at coordinate
      drawPawn(pawn, coord.row, coord.col);
    }
  }
}
```

### 3. Handle Movement Animation

When a pawn moves from `fromIndex` to `toIndex`:

```typescript
async function animatePawnMovement(pawnId: string, result: MoveResult) {
  const pawn = findPawn(pawnId);
  if (!pawn) return;

  // Get cell IDs for start and end
  const traversal = getTraversal(pawn.playerId, gameState.config.boardSize);
  const fromCellId = traversal.cellIds[result.fromIndex];
  const toCellId = traversal.cellIds[result.toIndex];

  // Get coordinates
  const fromCoord = getCoordinateForCell(fromCellId, board);
  const toCoord = getCoordinateForCell(toCellId, board);

  // Animate step by step through intermediate cells
  for (let i = result.fromIndex + 1; i <= result.toIndex; i++) {
    const stepCellId = traversal.cellIds[i];
    const stepCoord = getCoordinateForCell(stepCellId, board);

    await movePawnToCoord(pawn, stepCoord, /* delay */ 200);
  }

  // Handle captures
  if (result.captured.length > 0) {
    for (const capturedId of result.captured) {
      await showCaptureAnimation(capturedId);
    }
  }
}
```

### 4. Highlight Valid Moves

When showing which pawns can move:

```typescript
function highlightValidMoves() {
  const movable = engine.getMovablePawns();

  for (const pawnIndex of movable) {
    const player = gameState.players[gameState.currentPlayerId];
    const pawn = player.pawns[pawnIndex];
    const traversal = getTraversal(player.id, gameState.config.boardSize);

    // Calculate destination
    const roll = gameState.lastRoll!.value;
    const destIndex = Math.min(
      pawn.pathIndex + roll,
      traversal.cellIds.length - 1,
    );
    const destCellId = traversal.cellIds[destIndex];
    const coord = getCoordinateForCell(destCellId, board);

    // Highlight destination
    highlightCell(coord.row, coord.col);
  }
}
```

### 5. Debug Mode (Optional)

Show debug information for development:

```typescript
import { DebugRenderer } from "@ludo/game-engine";

function toggleDebugMode() {
  console.log(DebugRenderer.formatDebugInfo(gameState, board));
}
```

---

## Component Structure

### BoardView

- Renders static grid
- Renders safe squares
- Renders gate positions
- Renders inner loop entry points

### PawnView

- Tracks pawn position via pathIndex → cellId → coordinate
- Handles animations
- Shows captured state

### GameController

- Handles user moves
- Calls `engine.applyMove(pawnIndex)`
- Updates GameState
- Triggers re-render

---

## Important Notes

### ✅ DO

- Use `getCoordinateForCell()` for rendering
- Use `getCellAtPathIndex()` for movement logic
- Store pawn position as `pathIndex`
- Compare pawns using `cellId`

### ❌ DON'T

- Store pawn position as coordinates
- Calculate movement from coordinates
- Derive board layout from coordinates
- Use coordinate rotation
- Generate paths procedurally

---

## Example: Full Render Loop

```typescript
export function renderGame() {
  const state = engine.getState();
  const board = engine.getBoard();

  clearCanvas();

  // Render board cells
  for (const [cellIdStr, coord] of Object.entries(board.cellCoordinates)) {
    const cellId = Number(cellIdStr);
    const isSafe = board.safeCells.has(cellId);
    const isGate = checkIfGate(cellId);
    const isInnerEntry = checkIfInnerEntry(cellId);

    drawCell({
      coord,
      cellId,
      isSafe,
      isGate,
      isInnerEntry,
    });
  }

  // Render pawns
  for (const player of state.players) {
    for (const pawn of player.pawns) {
      if (pawn.finished) {
        drawPawnAtHome(pawn);
      } else {
        const traversal = getTraversal(player.id, state.config.boardSize);
        const cellId = traversal.cellIds[pawn.pathIndex];
        const coord = getCoordinateForCell(cellId, board);
        drawPawn({
          pawn,
          playerId: player.id,
          color: player.color,
          coord,
          isCapturable: checkIfCapturable(cellId, board),
        });
      }
    }
  }

  // Highlight movable pawns' destinations
  const roll = state.lastRoll?.value;
  if (roll && state.phase === "SELECTING") {
    const movable = engine.getMovablePawns();
    for (const pawnIndex of movable) {
      const pawn = state.players[state.currentPlayerId].pawns[pawnIndex];
      const traversal = getTraversal(
        state.currentPlayerId,
        state.config.boardSize,
      );
      const destIndex = Math.min(
        pawn.pathIndex + roll,
        traversal.cellIds.length - 1,
      );
      const destCellId = traversal.cellIds[destIndex];
      const coord = getCoordinateForCell(destCellId, board);
      highlightDestination(coord);
    }
  }
}
```

---

## Testing Integration

Use `DebugRenderer` to verify correctness:

```typescript
const errors = DebugRenderer.verifyBoard(state, board);
if (errors.length > 0 && !errors[0].includes("✓")) {
  console.error("Board verification failed:", errors);
} else {
  console.log("✓ Board is valid");
}
```

---

This architecture ensures that:

1. **Movement is correct** (tested)
2. **Rendering is separate** (no game logic in UI)
3. **Code is maintainable** (clear separation of concerns)
4. **Bugs are easier to find** (use debug renderer)
