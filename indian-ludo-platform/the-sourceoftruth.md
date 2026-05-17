# Chowka Baara / Ashta Chamma — Final Movement Architecture Specification

This document defines the finalized board topology, traversal rules, movement semantics, and player path logic for both 5×5 and 7×7 boards.

This specification is the source of truth for future implementation and debugging.

---

# 1. CORE DESIGN PHILOSOPHY

The game is NOT directional movement.

Do NOT implement:

* move left/right/up/down
* edge turning logic
* dynamic path generation
* procedural spiral creation
* coordinate-based movement rules

The game is fundamentally:

* explicit numbered board cells
* explicit traversal sequences
* path-index progression
* shared board coordinates
* player-specific traversal orderings

Movement should ALWAYS be:

pawn.pathIndex + roll

Coordinates are ONLY for rendering.

---

# 2. IMPORTANT ARCHITECTURAL REALIZATION

The earlier implementation incorrectly assumed:

* globally shared traversal order
* coordinate rotation
* generated spirals
* outer + inner independent geometry

This was wrong.

Correct understanding:

* board cells are globally shared
* traversal order depends on player orientation
* players follow different ordered sequences across shared cells
* inner traversal order rotates logically
* NOT spatially

Critical distinction:

Rotate traversal SEQUENCES.
Do NOT rotate coordinates.

---

# 3. GENERAL GAME RULES

## Movement

Movement is path-index-based only.

Each player owns an ordered traversal array.

The pawn stores:

* pathIndex
* finished
* captureCount

The renderer converts:

cellId -> coordinates

---

## Capture Unlock Rule

A player may enter inner loops ONLY IF:

player.hasEverCaptured == true

This is PLAYER-LEVEL unlock.

Not pawn-level.

Meaning:

If any pawn captures once,
ALL pawns of that player may use inner gates permanently.

---

## Gate Rule

Every player has:

* one final outer-loop gate square

At the gate:

IF player.hasEverCaptured == false:

* pawn stops permanently at gate
* cannot proceed further

IF player.hasEverCaptured == true:

* pawn enters inner traversal

Important:
There is NO infinite outer loop.

---

## Capture Rules

* safe squares cannot be captured
* landing on opponent stack captures ONLY ONE pawn
* no blockade/gatti behavior
* stacking rules configurable separately

---

# 4. 5×5 BOARD

---

# 4.1 GLOBAL CELL NUMBERING

Board uses explicit numbered cells.

Important cells:

| Cell | Meaning     |
| ---- | ----------- |
| 0    | Bottom home |
| 4    | Right home  |
| 8    | Top home    |
| 12   | Left home   |
| 24   | Goal        |

---

# 4.2 SAFE CELLS

Safe cells:

0, 4, 8, 12, 24

---

# 4.3 5×5 OUTER LOOP

Canonical outer loop:

0 → 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8 → 9 → 10 → 11 → 12 → 13 → 14 → 15

---

# 4.4 5×5 INNER LOOP

Canonical inner loop:

16 → 17 → 18 → 19 → 20 → 21 → 22 → 23 → 24(goal)

Traversal direction:
clockwise

---

# 4.5 PLAYER PATHS — 5×5

---

## PLAYER 1 — BOTTOM PLAYER

Home:
0

Gate:
15

Inner Entry:
16

Outer traversal:

0 → 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8 → 9 → 10 → 11 → 12 → 13 → 14 → 15

If unlocked:

16 → 17 → 18 → 19 → 20 → 21 → 22 → 23 → 24

---

## PLAYER 2 — TOP PLAYER

Home:
8

Gate:
7

Inner Entry:
20

Outer traversal:

8 → 9 → 10 → 11 → 12 → 13 → 14 → 15 → 0 → 1 → 2 → 3 → 4 → 5 → 6 → 7

If unlocked:

20 → 21 → 22 → 23 → 16 → 17 → 18 → 19 → 24

---

## PLAYER 3 — LEFT PLAYER

Home:
12

Gate:
11

Inner Entry:
18

Outer traversal:

12 → 13 → 14 → 15 → 0 → 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8 → 9 → 10 → 11

If unlocked:

18 → 19 → 20 → 21 → 22 → 23 → 16 → 17 → 24

---

## PLAYER 4 — RIGHT PLAYER

Home:
4

Gate:
3

Inner Entry:
22

Outer traversal:

4 → 5 → 6 → 7 → 8 → 9 → 10 → 11 → 12 → 13 → 14 → 15 → 0 → 1 → 2 → 3

If unlocked:

22 → 23 → 16 → 17 → 18 → 19 → 20 → 21 → 24

---

# 5. 7×7 BOARD

---

# 5.1 GLOBAL CELL NUMBERING

Important cells:

| Cell | Meaning     |
| ---- | ----------- |
| 0    | Bottom home |
| 6    | Right home  |
| 12   | Top home    |
| 18   | Left home   |
| 48   | Goal        |

---

# 5.2 SAFE CELLS

Safe cells:

0, 6, 12, 18, 24, 28, 32, 36, 48

---

# 5.3 7×7 OUTER LOOP

Canonical outer loop:

0 → 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8 → 9 → 10 → 11 → 12 → 13 → 14 → 15 → 16 → 17 → 18 → 19 → 20 → 21 → 22 → 23

---

# 5.4 7×7 INNER LOOP — LAYER 1

Canonical first inner layer:

24 → 25 → 26 → 27 → 28 → 29 → 30 → 31 → 32 → 33 → 34 → 35 → 36 → 37 → 38 → 39

Traversal direction:
clockwise

---

# 5.5 7×7 INNER LOOP — LAYER 2

Canonical second inner layer:

40 → 41 → 42 → 43 → 44 → 45 → 46 → 47 → 48(goal)

Traversal direction:
clockwise

---

# 5.6 PLAYER PATHS — 7×7

---

## PLAYER 1 — BOTTOM PLAYER

Home:
0

Gate:
23

Inner1 Entry:
24

Inner2 Entry:
40

Outer traversal:

0 → 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8 → 9 → 10 → 11 → 12 → 13 → 14 → 15 → 16 → 17 → 18 → 19 → 20 → 21 → 22 → 23

If unlocked:

24 → 25 → 26 → 27 → 28 → 29 → 30 → 31 → 32 → 33 → 34 → 35 → 36 → 37 → 38 → 39

Then:

40 → 41 → 42 → 43 → 44 → 45 → 46 → 47 → 48

---

## PLAYER 2 — TOP PLAYER

Home:
12

Gate:
11

Inner1 Entry:
32

Inner2 Entry:
44

Outer traversal:

12 → 13 → 14 → 15 → 16 → 17 → 18 → 19 → 20 → 21 → 22 → 23 → 0 → 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8 → 9 → 10 → 11

If unlocked:

32 → 33 → 34 → 35 → 36 → 37 → 38 → 39 → 24 → 25 → 26 → 27 → 28 → 29 → 30 → 31

Then:

44 → 45 → 46 → 47 → 40 → 41 → 42 → 43 → 48

---

## PLAYER 3 — LEFT PLAYER

Home:
18

Gate:
17

Inner1 Entry:
28

Inner2 Entry:
42

Outer traversal:

18 → 19 → 20 → 21 → 22 → 23 → 0 → 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8 → 9 → 10 → 11 → 12 → 13 → 14 → 15 → 16 → 17

If unlocked:

28 → 29 → 30 → 31 → 32 → 33 → 34 → 35 → 36 → 37 → 38 → 39 → 24 → 25 → 26 → 27

Then:

42 → 43 → 44 → 45 → 46 → 47 → 40 → 41 → 48

---

## PLAYER 4 — RIGHT PLAYER

Home:
6

Gate:
5

Inner1 Entry:
36

Inner2 Entry:
46

Outer traversal:

6 → 7 → 8 → 9 → 10 → 11 → 12 → 13 → 14 → 15 → 16 → 17 → 18 → 19 → 20 → 21 → 22 → 23 → 0 → 1 → 2 → 3 → 4 → 5

If unlocked:

36 → 37 → 38 → 39 → 24 → 25 → 26 → 27 → 28 → 29 → 30 → 31 → 32 → 33 → 34 → 35

Then:

46 → 47 → 40 → 41 → 42 → 43 → 44 → 45 → 48

---

# 6. FINAL IMPLEMENTATION STRATEGY

Correct implementation architecture:

## Global Definitions

* cell coordinates
* safe cells
* canonical rings
* player home positions
* gate positions
* inner entry positions

---

## Derived Logic

Player traversal arrays should be generated by:

* rotating ordered SEQUENCES
* NOT rotating coordinates

---

## Important Engineering Rule

The board geometry should NEVER determine movement.

The traversal arrays ARE the movement logic.

---

# 7. IMPORTANT FINAL NOTES

Do NOT procedurally generate:

* spirals
* rotations
* path geometry

Do NOT use:

* directional movement
* tile turning logic
* edge detection
* coordinate traversal

Use:

* explicit ordered sequences
* path-index progression
* deterministic traversal tables

The system should become:

* deterministic
* debuggable
* human-readable
* easy to verify manually
* easy to extend
* stable for AI and multiplayer

# BOARD NUMBERING REFERENCE TABLES

These tables define the canonical board numbering used throughout the system.

This numbering is the source of truth for:

* traversal logic
* safe squares
* gate squares
* inner entries
* rendering coordinate mapping
* debugging

Movement semantics MUST always follow these numbering systems.

---

# 5×5 BOARD NUMBERING

Row 0: 10 | 9 | 8 | 7 | 6
Row 1: 11 | 18 | 19 | 20 | 5
Row 2: 12 | 17 | 24 | 21 | 4
Row 3: 13 | 16 | 23 | 22 | 3
Row 4: 14 | 15 | 0 | 1 | 2

---

# IMPORTANT 5×5 NOTES

## Homes

| Player | Home |
| ------ | ---- |
| Bottom | 0    |
| Right  | 4    |
| Top    | 8    |
| Left   | 12   |

---

## Safe Squares

0, 4, 8, 12, 24

---

## Gate Squares

| Player | Gate |
| ------ | ---- |
| Bottom | 15   |
| Right  | 3    |
| Top    | 7    |
| Left   | 11   |

---

## Inner Entries

| Player | Inner Entry |
| ------ | ----------- |
| Bottom | 16          |
| Right  | 22          |
| Top    | 20          |
| Left   | 18          |

---

# 7×7 BOARD NUMBERING

Row 0: 15 | 14 | 13 | 12 | 11 | 10 | 9

Row 1: 16 | 28 | 29 | 30 | 31 | 32 | 8

Row 2: 17 | 27 | 42 | 43 | 44 | 33 | 7

Row 3: 18 | 26 | 41 | 48 | 45 | 34 | 6

Row 4: 19 | 25 | 40 | 47 | 46 | 35 | 5

Row 5: 20 | 24 | 39 | 38 | 37 | 36 | 4

Row 6: 21 | 22 | 23 | 0 | 1 | 2 | 3

# IMPORTANT 7×7 NOTES

## Homes

| Player | Home |
| ------ | ---- |
| Bottom | 0    |
| Right  | 6    |
| Top    | 12   |
| Left   | 18   |

---

## Safe Squares

0, 6, 12, 18, 24, 28, 32, 36, 48

---

## Gate Squares

| Player | Gate |
| ------ | ---- |
| Bottom | 23   |
| Right  | 5    |
| Top    | 11   |
| Left   | 17   |

---

## First Inner Entries

| Player | Inner1 Entry |
| ------ | ------------ |
| Bottom | 24           |
| Right  | 36           |
| Top    | 32           |
| Left   | 28           |

---

## Second Inner Entries

| Player | Inner2 Entry |
| ------ | ------------ |
| Bottom | 40           |
| Right  | 46           |
| Top    | 44           |
| Left   | 42           |

---

# IMPORTANT IMPLEMENTATION NOTE

These numbering tables define:

* logical movement
* traversal semantics
* path rotations
* gate transitions

Coordinates should ONLY be derived from these tables for rendering.

Movement logic should NEVER derive itself from coordinates.
