import { MovementEngine } from '../pawn/MovementEngine.js';
import type { BoardDefinition } from '../board/BoardConfig.js';
import { getTraversal } from '../board/TraversalTables.js';
import type { GameState, GamePhase, Player, Pawn, PlayerId, GameConfig } from '../types.js';

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(`State validation failed: ${message}`);
}

function assertPhase(phase: GamePhase): void {
  const validPhases: GamePhase[] = ['ROLLING', 'SELECTING', 'GAME_OVER'];
  assert(validPhases.includes(phase), `Invalid game phase ${phase}`);
}

function validatePawnState(pawn: Pawn, player: Player, traversalLength: number): void {
  assert(typeof pawn.pathIndex === 'number', 'pawn.pathIndex must be numeric');
  assert(Number.isInteger(pawn.pathIndex), 'pawn.pathIndex must be an integer');
  assert(pawn.pathIndex >= 0, 'pawn.pathIndex must not be negative');
  assert(pawn.pathIndex < traversalLength, 'pawn.pathIndex exceeds traversal length');
  assert(pawn.playerId === player.id, 'pawn.playerId must match player id');
  assert(pawn.pawnIndex >= 0 && pawn.pawnIndex < 4, 'pawnIndex must be between 0 and 3');
  assert(pawn.captureCount >= 0, 'pawn.captureCount must be non-negative');
  if (pawn.finished) {
    assert(pawn.pathIndex === traversalLength - 1, 'finished pawn must be at goal index');
  } else {
    assert(pawn.pathIndex < traversalLength - 1, 'unfinished pawn must not be at goal');
  }
}

function validatePlayerState(player: Player, state: GameState): void {
  assert(player.id >= 0 && player.id < state.players.length, 'player id out of range');
  assert(player.pawns.length === 4, 'player must have exactly 4 pawns');
  assert(player.finished >= 0 && player.finished <= 4, 'player.finished must be between 0 and 4');

  const pawnIndexes = new Set<number>();
  let finishedCount = 0;

  const traversal = getTraversal(player.position as any, state.config.boardSize);

  for (const pawn of player.pawns) {
    assert(!pawnIndexes.has(pawn.pawnIndex), 'duplicate pawnIndex for player');
    pawnIndexes.add(pawn.pawnIndex);
    validatePawnState(pawn, player, traversal.cellIds.length);
    if (pawn.finished) finishedCount += 1;
  }

  assert(player.finished === finishedCount, 'player.finished count must match finished pawns');
  assert(player.hasEverCaptured === true || player.hasEverCaptured === false, 'player.hasEverCaptured must be boolean');
};

export function validateGameState(state: GameState, board: BoardDefinition): void {
  assert(board.size === state.config.boardSize, 'board size must match game config');
  assert(state.players.length === state.config.playerCount, 'player count mismatch');
  assert(state.currentPlayerId >= 0 && state.currentPlayerId < state.players.length, 'currentPlayerId out of range');
  assert(state.turnNumber >= 0, 'turnNumber must be non-negative');
  assert(state.turnNumber === state.moveHistory.length, 'turnNumber must equal moveHistory length');
  assert(state.consecutiveBonusRolls >= 0 && state.consecutiveBonusRolls <= 2, 'consecutiveBonusRolls must be 0..2');

  assertPhase(state.phase);

  if (state.phase === 'ROLLING') {
    assert(state.lastRoll === null, 'ROLLING phase must have no pending roll');
  }

  if (state.phase === 'SELECTING') {
    assert(state.lastRoll !== null, 'SELECTING phase must have a pending roll');
    const currentPlayer = state.players[state.currentPlayerId];
    assert(currentPlayer.finished < 4, 'current player must not be eliminated during SELECTING');
    const movable = currentPlayer.pawns.map((_, i) => i).some((pawnIndex) =>
      MovementEngine.canPawnMove(state, pawnIndex, state.lastRoll!.value),
    );
    assert(movable, 'SELECTING phase must have at least one movable pawn');
  }

  if (state.phase === 'GAME_OVER') {
    assert(state.lastRoll === null, 'GAME_OVER phase must have no pending roll');
    assert(state.winner !== null, 'GAME_OVER phase must declare a winner');
    assert(state.players[state.winner].finished === 4, 'winner must have all pawns finished');
  } else {
    assert(state.winner === null, 'non-GAME_OVER state must not have a winner');
  }

  const allPawnIds = new Set<string>();

  for (const player of state.players) {
    validatePlayerState(player, state);
    for (const pawn of player.pawns) {
      assert(!allPawnIds.has(pawn.id), 'pawn id must be globally unique');
      allPawnIds.add(pawn.id);
    }
  }

  if (state.phase !== 'GAME_OVER') {
    const hasActivePlayers = state.players.some((player) => player.finished < 4);
    assert(hasActivePlayers, 'game must have at least one active player when not game over');
    const current = state.players[state.currentPlayerId];
    assert(current.finished < 4, 'current player must not be eliminated unless game is over');
  }
}
