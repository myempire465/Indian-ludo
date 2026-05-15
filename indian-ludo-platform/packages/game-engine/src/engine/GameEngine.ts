import type { GameConfig, GameState, RollResult, MoveResult, PlayerId } from '../types.js';
import { getPlayerPositions } from '../types.js';
import { createBoard, BoardDefinition } from '../board/BoardConfig.js';
import { ShellDice } from '../dice/ShellDice.js';
import { MovementEngine } from '../pawn/MovementEngine.js';
import { RuleBasedAI } from '../ai/RuleBasedAI.js';

export class GameEngine {
  private state: GameState;
  private board: BoardDefinition;

  constructor(config: GameConfig) {
    this.board = createBoard(config.boardSize);
    this.state = this.buildInitialState(config);
    this.injectBoard();
  }

  getState(): Readonly<GameState> { return this.state; }

  roll(): RollResult | null {
    if (this.state.phase !== 'ROLLING') return null;
    return this.applyRoll(ShellDice.roll());
  }

  rollDeterministic(facesUp: number): RollResult | null {
    if (this.state.phase !== 'ROLLING') return null;
    return this.applyRoll(ShellDice.rollDeterministic(facesUp));
  }

  getMovablePawns(): number[] {
    if (!this.state.lastRoll) return [];
    const roll = this.state.lastRoll.value;
    return this.state.players[this.state.currentPlayerId].pawns
      .map((_, i) => i)
      .filter(i => MovementEngine.canPawnMove(this.state, i, roll));
  }

  applyMove(pawnIndex: number): MoveResult | null {
    if (this.state.phase !== 'SELECTING') return null;
    if (!this.getMovablePawns().includes(pawnIndex)) return null;
    const partial = MovementEngine.computeMove(this.state, pawnIndex);
    const result: MoveResult = { ...partial, consecutiveBonusCancel: false };
    this.mutateState(result);
    this.state.moveHistory.push(result);
    if (result.gameOver) {
      this.state.phase = 'GAME_OVER';
      this.state.winner = this.state.currentPlayerId;
    } else if (result.bonusTurn) {
      this.state.phase = 'ROLLING';
      this.state.lastRoll = null;
    } else {
      this.state.lastRoll = null;
      this.advancePlayer();
    }
    return result;
  }

  applyAIMove(): MoveResult | null {
    const movable = this.getMovablePawns();
    if (!movable.length) return null;
    return this.applyMove(RuleBasedAI.choosePawn(this.state, movable));
  }

  reset(): void {
    this.state = this.buildInitialState(this.state.config);
    this.injectBoard();
  }

  private applyRoll(roll: RollResult): RollResult {
    if (ShellDice.isTurnCancelled(this.state.consecutiveBonusRolls, roll)) {
      this.state.consecutiveBonusRolls = 0;
      this.state.lastRoll = null;
      this.advancePlayer();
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
    return roll;
  }

  private mutateState(result: MoveResult): void {
    const player = this.state.players[this.state.currentPlayerId];
    const pawn   = player.pawns.find(p => p.id === result.pawnId)!;
    const outer  = this.state._outerTrackEnd!;

    pawn.pathIndex = result.toIndex;
    if (!pawn.completedOuterLoop && result.toIndex > outer) pawn.completedOuterLoop = true;
    if (result.reachedMane) { pawn.finished = true; player.finished++; }
    if (result.captured.length > 0) {
      player.hasEverCaptured = true;
      pawn.captureCount += result.captured.length;
      for (const capId of result.captured) {
        for (const opp of this.state.players) {
          const op = opp.pawns.find(p => p.id === capId);
          if (op) { op.pathIndex = 0; op.finished = false; }
        }
      }
    }
    this.state.turnNumber++;
  }

  private advancePlayer(): void {
    const n    = this.state.config.playerCount;
    let next   = (this.state.currentPlayerId + 1) % n;
    for (let i = 0; i < n; i++) {
      if (this.state.players[next].finished < 4) break;
      next = (next + 1) % n;
    }
    this.state.currentPlayerId = next as PlayerId;
    this.state.phase = 'ROLLING';
    this.state.lastRoll = null;
    this.state.consecutiveBonusRolls = 0;
  }

  private buildInitialState(config: GameConfig): GameState {
    let positions = getPlayerPositions(config.playerCount);
    if (config.playerCount === 2) {
      // Force human bottom and CPU top in 2-player mode.
      positions = [2, 0];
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
        completedOuterLoop:  false,
      })),
      finished:          0,
      hasEverCaptured:   false,
    }));
    return {
      config, players,
      currentPlayerId:      0 as PlayerId,
      phase:                'ROLLING',
      lastRoll:             null,
      consecutiveBonusRolls: 0,
      moveHistory:          [],
      winner:               null,
      turnNumber:           0,
    };
  }

  private injectBoard(): void {
    // Map each player's full path by their board POSITION (not id)
    this.state._playerPaths  = this.state.players.map(p => this.board.allPaths[p.position]);
    this.state._safeCells    = this.board.safeCells;
    this.state._pathLength   = this.board.allPaths[0].length;
    this.state._outerTrackEnd = this.board.outerTrackEnd;
  }
}
