import type { GameConfig, GameState, RollResult, MoveResult, PlayerId } from '../types.js';
import { getPlayerPositions } from '../types.js';
import { createBoard, type BoardDefinition } from '../board/BoardConfig.js';
import { ShellDice } from '../dice/ShellDice.js';
import { MovementEngine } from '../pawn/MovementEngine.js';
import { RuleBasedAI } from '../ai/RuleBasedAI.js';
import { validateGameState } from './StateValidator.js';

export class GameEngine {
  private state: GameState;
  private board: BoardDefinition;

  constructor(config: GameConfig) {
    this.board = createBoard(config.boardSize);
    this.state = this.buildInitialState(config);
  }

  getState(): Readonly<GameState> { return JSON.parse(JSON.stringify(this.state)) as Readonly<GameState>; }
  
  getBoard(): Readonly<BoardDefinition> { return this.board; }

  roll(): RollResult {
    if (this.state.phase !== 'ROLLING') {
      throw new Error('roll() can only be called during ROLLING phase');
    }
    const result = this.applyRoll(ShellDice.roll());
    validateGameState(this.state, this.board);
    return result;
  }

  rollDeterministic(facesUp: number): RollResult {
    if (this.state.phase !== 'ROLLING') {
      throw new Error('rollDeterministic() can only be called during ROLLING phase');
    }
    const result = this.applyRoll(ShellDice.rollDeterministic(facesUp));
    validateGameState(this.state, this.board);
    return result;
  }

  getMovablePawns(): number[] {
    if (!this.state.lastRoll) return [];
    const roll = this.state.lastRoll.value;
    return this.state.players[this.state.currentPlayerId].pawns
      .map((_, i) => i)
      .filter(i => MovementEngine.canPawnMove(this.state, i, roll));
  }

  applyMove(pawnIndex: number): MoveResult {
    if (this.state.phase !== 'SELECTING') {
      throw new Error('applyMove() can only be called during SELECTING phase');
    }

    const movable = this.getMovablePawns();
    if (!movable.includes(pawnIndex)) {
      throw new Error('applyMove() received a pawn index that cannot legally move');
    }

    const partial = MovementEngine.computeMove(this.state, pawnIndex);
    const result: MoveResult = { ...partial, consecutiveBonusCancel: false };
    this.mutateState(result);
    this.state.moveHistory.push(result);
    this.state.eventLog.push({ type: 'move', payload: result });

    if (result.gameOver) {
      this.state.phase = 'GAME_OVER';
      this.state.winner = this.state.currentPlayerId;
      this.state.lastRoll = null;
    } else if (result.bonusTurn) {
      this.state.phase = 'ROLLING';
      this.state.lastRoll = null;
    } else {
      this.state.lastRoll = null;
      this.advancePlayer();
    }

    validateGameState(this.state, this.board);
    return result;
  }

  applyAIMove(): MoveResult | null {
    if (this.state.phase !== 'SELECTING') {
      throw new Error('applyAIMove() can only be called during SELECTING phase');
    }

    const movable = this.getMovablePawns();
    if (!movable.length) {
      throw new Error('applyAIMove() called with no movable pawns');
    }

    return this.applyMove(RuleBasedAI.choosePawn(this.state, movable));
  }

  reset(): void {
    this.state = this.buildInitialState(this.state.config);
    validateGameState(this.state, this.board);
  }

  // Return a deep-cloned, immutable snapshot of the game state for external consumers
  serializeGameState(): string {
    return JSON.stringify(this.state);
  }

  restoreSerializedState(serialized: string): void {
    const parsed = JSON.parse(serialized) as GameState;
    validateGameState(parsed, this.board);
    this.state = parsed;
  }

  private applyRoll(roll: RollResult): RollResult {
    // Record roll for deterministic replay
    this.state.diceHistory.push(roll);
    this.state.eventLog.push({ type: 'roll', payload: roll });
    if (ShellDice.isTurnCancelled(this.state.consecutiveBonusRolls, roll)) {
      this.state.consecutiveBonusRolls = 0;
      this.state.lastRoll = null;
      this.advancePlayer();
      validateGameState(this.state, this.board);
      return roll;
    }

    this.state.consecutiveBonusRolls = roll.bonusTurn
      ? this.state.consecutiveBonusRolls + 1 : 0;
    this.state.lastRoll = roll;

    const movable = this.getMovablePawns();
    if (!movable.length) {
      this.state.lastRoll = null;
      this.advancePlayer();
    } else {
      this.state.phase = 'SELECTING';
    }

    validateGameState(this.state, this.board);
    return roll;
  }

  private mutateState(result: MoveResult): void {
    const player = this.state.players[this.state.currentPlayerId];
    const pawn   = player.pawns.find(p => p.id === result.pawnId);
    if (!pawn) {
      throw new Error('mutateState() cannot find pawn for move result');
    }

    pawn.pathIndex = result.toIndex;

    if (result.reachedMane) {
      if (pawn.finished) {
        throw new Error('mutateState() cannot finish an already finished pawn');
      }
      pawn.finished = true;
      player.finished += 1;
    }

    if (result.captured.length > 0) {
      player.hasEverCaptured = true;
      pawn.captureCount += result.captured.length;

      for (const capId of result.captured) {
        let capturedPawnFound = false;
        for (const opp of this.state.players) {
          const op = opp.pawns.find(p => p.id === capId);
          if (op) {
            capturedPawnFound = true;
            op.pathIndex = 0;
            op.finished = false;
            break;
          }
        }
        if (!capturedPawnFound) {
          throw new Error(`mutateState() captured pawn id ${capId} not found`);
        }
      }
    }

    this.state.turnNumber += 1;
  }

  private advancePlayer(): void {
    const n    = this.state.config.playerCount;
    let next   = (this.state.currentPlayerId + 1) % n;
    let tries  = 0;

    while (tries < n && this.state.players[next].finished === 4) {
      next = (next + 1) % n;
      tries += 1;
    }

    if (tries >= n && this.state.players[next].finished === 4) {
      throw new Error('advancePlayer() cannot find an active player');
    }

    this.state.currentPlayerId = next as PlayerId;
    this.state.phase = 'ROLLING';
    this.state.lastRoll = null;
    this.state.consecutiveBonusRolls = 0;
  }

  private buildInitialState(config: GameConfig): GameState {
    let positions = getPlayerPositions(config.playerCount);
    // Ensure human (player id 0) is always assigned seat/position 0.
    const zeroIdx = positions.indexOf(0);
    if (zeroIdx > 0) {
      positions = positions.slice(zeroIdx).concat(positions.slice(0, zeroIdx));
    }
    const players = positions.map((pos, idx) => ({
      id:               idx as PlayerId,
      name:             config.playerNames[idx] ?? `Player ${idx + 1}`,
      position:         pos,
      color:            config.playerColors[idx] ?? ['red','blue','green','yellow'][idx],
      pawns:            Array.from({ length: 4 }, (_, pi) => ({
        id:                  `p${idx}-${pi}`,
        playerId:            idx as PlayerId,
        pawnIndex:           pi,
        pathIndex:           0,
        finished:            false,
        captureCount:        0,
      })),
      finished:          0,
      hasEverCaptured:   false,
    }));
    const initialState: GameState = {
      config, players,
      currentPlayerId:      0 as PlayerId,
      phase:                'ROLLING',
      lastRoll:             null,
      diceHistory:          [],
      eventLog:             [],
      consecutiveBonusRolls: 0,
      moveHistory:          [],
      winner:               null,
      turnNumber:           0,
    };
    validateGameState(initialState, this.board);
    return initialState;
  }
}
