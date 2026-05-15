export type PlayerId = 0 | 1 | 2 | 3;
export type PlayerColor = 'red' | 'blue' | 'green' | 'yellow';
export type DiceType = 'cowries' | 'tamarind';

export interface Coord {
  readonly row: number;
  readonly col: number;
}

export interface Pawn {
  readonly id: string;
  readonly playerId: PlayerId;
  readonly pawnIndex: number;
  pathIndex: number;
  finished: boolean;
  captureCount: number;
  completedOuterLoop: boolean;
}

export interface Player {
  readonly id: PlayerId;
  readonly name: string;
  /** Board position: 0=top, 1=right, 2=bottom, 3=left */
  readonly position: number;
  readonly color: PlayerColor;
  pawns: Pawn[];
  finished: number;
  hasEverCaptured: boolean;
}

export interface RollResult {
  facesUp: number;
  value: number;
  bonusTurn: boolean;
}

export type GamePhase = 'WAITING' | 'ROLLING' | 'SELECTING' | 'ANIMATING' | 'GAME_OVER';

export interface GameConfig {
  boardSize: 5 | 7;
  playerCount: 2 | 3 | 4;
  playerNames: string[];
  playerColors: PlayerColor[];
  diceType: DiceType;
}

export interface MoveResult {
  pawnId: string;
  fromIndex: number;
  toIndex: number;
  captured: string[];
  reachedMane: boolean;
  bonusTurn: boolean;
  consecutiveBonusCancel: boolean;
  gameOver: boolean;
  winnerId?: PlayerId;
}

export interface GameState {
  config: GameConfig;
  players: Player[];
  currentPlayerId: PlayerId;
  phase: GamePhase;
  lastRoll: RollResult | null;
  consecutiveBonusRolls: number;
  moveHistory: MoveResult[];
  winner: PlayerId | null;
  turnNumber: number;
  // Board context (injected by GameEngine)
  _playerPaths?: ReadonlyArray<ReadonlyArray<Coord>>;
  _safeCells?: ReadonlySet<string>;
  _pathLength?: number;
  _outerTrackEnd?: number;
}

/** Returns which board positions are used for a given player count.
 *  2-player: top (0) + bottom (2) — opposite sides
 *  3-player: top (0) + right (1) + left (3) — evenly spread
 *  4-player: all four sides
 */
export function getPlayerPositions(count: 2 | 3 | 4): number[] {
  if (count === 2) return [0, 2];
  if (count === 3) return [0, 1, 3];
  return [0, 1, 2, 3];
}
