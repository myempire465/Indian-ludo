/**
 * DebugRenderer.ts
 * 
 * Renders debug information about the board state
 * 
 * Shows:
 * - Cell IDs
 * - Player traversal indices
 * - Gate squares
 * - Safe squares
 * - Inner entry points
 * - Current pawn positions
 */

import type { GameState, PlayerId } from '../types.js';
import type { BoardDefinition } from '../board/BoardConfig.js';
import { getCoordinateForCell } from '../board/BoardConfig.js';
import { getTraversal } from '../board/TraversalTables.js';

export interface DebugCell {
  cellId: number;
  row: number;
  col: number;
  isSafe: boolean;
  isGoal: boolean;
  gateForPlayer: PlayerId | null;
  innerEntryForPlayer: PlayerId | null;
  homeForPlayer: PlayerId | null;
  pawnsHere: Array<{
    pawnId: string;
    playerId: PlayerId;
    pathIndex: number;
  }>;
}

export class DebugRenderer {
  /**
   * Get debug information for all cells
   */
  static getCellDebugInfo(
    state: GameState,
    board: BoardDefinition,
  ): DebugCell[] {
    const result: DebugCell[] = [];
    const safeCells = board.safeCells;
    const size = state.config.boardSize;
    const totalCells = size === 5 ? 25 : 49;

    for (let cellId = 0; cellId < totalCells; cellId++) {
      try {
        const coord = getCoordinateForCell(cellId, board);

        // Find gate and inner entry for each player
        let gateForPlayer: PlayerId | null = null;
        let innerEntryForPlayer: PlayerId | null = null;
        let homeForPlayer: PlayerId | null = null;

        for (let pid = 0; pid < state.config.playerCount; pid++) {
          const playerId = pid as PlayerId;
          const traversal = getTraversal(playerId, size);

          if (cellId === traversal.gateCell) {
            gateForPlayer = playerId;
          }
          if (cellId === traversal.innerEntry) {
            innerEntryForPlayer = playerId;
          }
          if (cellId === board.homes[playerId]) {
            homeForPlayer = playerId;
          }
        }

        // Find pawns on this cell
        const pawnsHere: DebugCell['pawnsHere'] = [];
        for (const player of state.players) {
          for (const pawn of player.pawns) {
            const traversal = getTraversal(
              player.position as any,
              state.config.boardSize,
            );
            if (
              traversal.cellIds[pawn.pathIndex] === cellId &&
              !pawn.finished
            ) {
              pawnsHere.push({
                pawnId: pawn.id,
                playerId: player.id,
                pathIndex: pawn.pathIndex,
              });
            }
          }
        }

        result.push({
          cellId,
          row: coord.row,
          col: coord.col,
          isSafe: safeCells.has(cellId),
          isGoal: size === 5 ? cellId === 24 : cellId === 48,
          gateForPlayer,
          innerEntryForPlayer,
          homeForPlayer,
          pawnsHere,
        });
      } catch {
        // Skip invalid cells
      }
    }

    return result;
  }

  /**
   * Format debug info as readable string
   */
  static formatDebugInfo(
    state: GameState,
    board: BoardDefinition,
  ): string {
    const cells = this.getCellDebugInfo(state, board);
    const size = state.config.boardSize;
    const lines: string[] = [];

    lines.push(`\n=== DEBUG: ${size}×${size} Board ===\n`);

    // Grid view
    const gridLines: string[][] = Array.from({ length: size }, () =>
      Array.from({ length: size }, () => '     ')
    );

    for (const cell of cells) {
      const content: string[] = [];
      content.push(`C${cell.cellId}`);

      if (cell.isSafe) content.push('S');
      if (cell.isGoal) content.push('G');
      if (cell.gateForPlayer !== null) {
        content.push(`G${cell.gateForPlayer}`);
      }
      if (cell.innerEntryForPlayer !== null) {
        content.push(`I${cell.innerEntryForPlayer}`);
      }
      if (cell.homeForPlayer !== null) {
        content.push(`H${cell.homeForPlayer}`);
      }

      const cellStr = content.join(',');
      gridLines[cell.row][cell.col] = cellStr.padEnd(6);
    }

    lines.push('Board Grid:');
    for (const row of gridLines) {
      lines.push('  ' + row.join(' | '));
    }
    lines.push('');

    // Pawn positions
    lines.push('Pawn Positions:');
    for (const player of state.players) {
      lines.push(`  Player ${player.id} (${player.color}):`);
      for (const pawn of player.pawns) {
        if (pawn.finished) {
          lines.push(`    ${pawn.id}: FINISHED`);
        } else {
          const traversal = getTraversal(player.position as any, size);
          const cellId = traversal.cellIds[pawn.pathIndex];
          const status = [];
          if (pawn.pathIndex === traversal.outerEnd) status.push('AT_GATE');
          if (pawn.pathIndex > traversal.outerEnd) status.push('IN_INNER');
          lines.push(
            `    ${pawn.id}: index=${pawn.pathIndex} cellId=${cellId} ${status.join(',')}`,
          );
        }
      }
    }
    lines.push('');

    // Traversal sequences
    lines.push('Traversal Sequences:');
    for (let pid = 0; pid < state.config.playerCount; pid++) {
      const playerId = pid as PlayerId;
      const traversal = getTraversal(playerId, size);
      lines.push(
        `  Player ${playerId}: [${traversal.cellIds.slice(0, 5).join(',')}...] (gate=${traversal.gateCell}, innerEntry=${traversal.innerEntry})`,
      );
    }
    lines.push('');

    return lines.join('\n');
  }

  /**
   * Log debug info to console
   */
  static logDebugInfo(state: GameState, board: BoardDefinition): void {
    console.log(this.formatDebugInfo(state, board));
  }

  /**
   * Get cell ID at position (for grid-based queries)
   */
  static getCellIdAt(row: number, col: number, board: BoardDefinition): number | null {
    for (const [cellId, coord] of Object.entries(board.cellCoordinates)) {
      if (coord.row === row && coord.col === col) {
        return Number(cellId);
      }
    }
    return null;
  }

  /**
   * Verify board consistency
   */
  static verifyBoard(state: GameState, board: BoardDefinition): string[] {
    const errors: string[] = [];

    // Check: all traversals cover unique paths
    for (let pid = 0; pid < state.config.playerCount; pid++) {
      const playerId = pid as PlayerId;
      const traversal = getTraversal(playerId, state.config.boardSize);

      // Check: gate cell is valid
      if (!board.cellCoordinates[traversal.gateCell]) {
        errors.push(
          `Player ${playerId}: invalid gate cell ${traversal.gateCell}`,
        );
      }

      // Check: inner entry is valid
      if (!board.cellCoordinates[traversal.innerEntry]) {
        errors.push(
          `Player ${playerId}: invalid inner entry ${traversal.innerEntry}`,
        );
      }

      // Check: goal is valid
      if (!board.cellCoordinates[traversal.goal]) {
        errors.push(
          `Player ${playerId}: invalid goal ${traversal.goal}`,
        );
      }

      // Check: no duplicates in traversal
      const seen = new Set<number>();
      for (const cellId of traversal.cellIds) {
        if (seen.has(cellId)) {
          errors.push(
            `Player ${playerId}: duplicate cell ${cellId} in traversal`,
          );
        }
        seen.add(cellId);
      }
    }

    if (errors.length === 0) {
      errors.push('✓ Board verification passed');
    }

    return errors;
  }
}
