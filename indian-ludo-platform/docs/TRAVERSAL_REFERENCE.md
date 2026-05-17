# Traversal Tables — Complete Reference

## Summary

This document contains the EXACT, definitive traversal sequences for both 5×5 and 7×7 boards.

**These ARE the game logic.** Not coordinates. Not procedures. THESE SEQUENCES.

---

## 5×5 BOARD

### Global Cell Numbering

```
Row 0:  10   9   8   7   6
Row 1:  11  18  19  20   5
Row 2:  12  17  24  21   4
Row 3:  13  16  23  22   3
Row 4:  14  15   0   1   2
```

**Safe Cells**: 0, 4, 8, 12, 24

### Player 0 (Bottom)

- **Outer Loop** (16 cells, indices 0-15):
  ```
  0 → 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8 → 9 → 10 → 11 → 12 → 13 → 14 → 15
  ```
- **Gate**: 15
- **Inner Loop** (9 cells, indices 16-24):
  ```
  16 → 17 → 18 → 19 → 20 → 21 → 22 → 23 → 24
  ```
- **Inner Entry**: 16
- **Goal**: 24

### Player 1 (Top)

- **Outer Loop** (16 cells, indices 0-15):
  ```
  8 → 9 → 10 → 11 → 12 → 13 → 14 → 15 → 0 → 1 → 2 → 3 → 4 → 5 → 6 → 7
  ```
- **Gate**: 7
- **Inner Loop** (9 cells, indices 16-24):
  ```
  20 → 21 → 22 → 23 → 16 → 17 → 18 → 19 → 24
  ```
- **Inner Entry**: 20
- **Goal**: 24

### Player 2 (Left)

- **Outer Loop** (16 cells, indices 0-15):
  ```
  12 → 13 → 14 → 15 → 0 → 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8 → 9 → 10 → 11
  ```
- **Gate**: 11
- **Inner Loop** (9 cells, indices 16-24):
  ```
  18 → 19 → 20 → 21 → 22 → 23 → 16 → 17 → 24
  ```
- **Inner Entry**: 18
- **Goal**: 24

### Player 3 (Right)

- **Outer Loop** (16 cells, indices 0-15):
  ```
  4 → 5 → 6 → 7 → 8 → 9 → 10 → 11 → 12 → 13 → 14 → 15 → 0 → 1 → 2 → 3
  ```
- **Gate**: 3
- **Inner Loop** (9 cells, indices 16-24):
  ```
  22 → 23 → 16 → 17 → 18 → 19 → 20 → 21 → 24
  ```
- **Inner Entry**: 22
- **Goal**: 24

---

## 7×7 BOARD

### Global Cell Numbering

```
Row 0:  15  14  13  12  11  10   9
Row 1:  16  28  29  30  31  32   8
Row 2:  17  27  42  43  44  33   7
Row 3:  18  26  41  48  45  34   6
Row 4:  19  25  40  47  46  35   5
Row 5:  20  24  39  38  37  36   4
Row 6:  21  22  23   0   1   2   3
```

**Safe Cells**: 0, 6, 12, 18, 24, 28, 32, 36, 48

### Player 0 (Bottom)

- **Outer Loop** (24 cells, indices 0-23):
  ```
  0 → 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8 → 9 → 10 → 11 → 12 → 13 → 14 → 15 → 16 → 17 → 18 → 19 → 20 → 21 → 22 → 23
  ```
- **Gate**: 23
- **Inner Loop** (25 cells, indices 24-48):
  ```
  24 → 25 → 26 → 27 → 28 → 29 → 30 → 31 → 32 → 33 → 34 → 35 → 36 → 37 → 38 → 39 → 40 → 41 → 42 → 43 → 44 → 45 → 46 → 47 → 48
  ```
- **Inner Entry**: 24
- **Goal**: 48

### Player 1 (Top)

- **Outer Loop** (24 cells, indices 0-23):
  ```
  12 → 13 → 14 → 15 → 16 → 17 → 18 → 19 → 20 → 21 → 22 → 23 → 0 → 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8 → 9 → 10 → 11
  ```
- **Gate**: 11
- **Inner Loop** (25 cells, indices 24-48):
  ```
  36 → 37 → 38 → 39 → 40 → 41 → 42 → 43 → 44 → 45 → 46 → 47 → 24 → 25 → 26 → 27 → 28 → 29 → 30 → 31 → 32 → 33 → 34 → 35 → 48
  ```
- **Inner Entry**: 36
- **Goal**: 48

### Player 2 (Right)

- **Outer Loop** (24 cells, indices 0-23):
  ```
  6 → 7 → 8 → 9 → 10 → 11 → 12 → 13 → 14 → 15 → 16 → 17 → 18 → 19 → 20 → 21 → 22 → 23 → 0 → 1 → 2 → 3 → 4 → 5
  ```
- **Gate**: 5
- **Inner Loop** (25 cells, indices 24-48):
  ```
  30 → 31 → 32 → 33 → 34 → 35 → 36 → 37 → 38 → 39 → 40 → 41 → 42 → 43 → 44 → 45 → 46 → 47 → 24 → 25 → 26 → 27 → 28 → 29 → 48
  ```
- **Inner Entry**: 30
- **Goal**: 48

### Player 3 (Left)

- **Outer Loop** (24 cells, indices 0-23):
  ```
  18 → 19 → 20 → 21 → 22 → 23 → 0 → 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8 → 9 → 10 → 11 → 12 → 13 → 14 → 15 → 16 → 17
  ```
- **Gate**: 17
- **Inner Loop** (25 cells, indices 24-48):
  ```
  42 → 43 → 44 → 45 → 46 → 47 → 24 → 25 → 26 → 27 → 28 → 29 → 30 → 31 → 32 → 33 → 34 → 35 → 36 → 37 → 38 → 39 → 40 → 41 → 48
  ```
- **Inner Entry**: 42
- **Goal**: 48

---

## Movement Formula

**ALWAYS**: `nextPathIndex = currentPathIndex + diceRoll`

Then: `cellId = traversal.cellIds[nextPathIndex]`

That's it. No coordinates involved in movement.

---

## Gate Behavior

At index == `traversal.outerEnd`:

- If `player.hasEverCaptured == false`: **CANNOT MOVE FORWARD**
- If `player.hasEverCaptured == true`: **CAN ENTER INNER**

---

## Verification

These sequences are now implemented in `TraversalTables.ts` as immutable data structures.

They are tested and verified to match the exact requirements.
