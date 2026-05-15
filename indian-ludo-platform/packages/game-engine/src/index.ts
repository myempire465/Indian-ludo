export { GameEngine } from './engine/GameEngine.js';
export { ShellDice } from './dice/ShellDice.js';
export { createBoard, coordKey } from './board/BoardConfig.js';
export { MovementEngine } from './pawn/MovementEngine.js';
export { RuleBasedAI } from './ai/RuleBasedAI.js';
export type {
  Coord, Pawn, Player, PlayerId, PlayerColor, DiceType,
  RollResult, GameState, GameConfig, MoveResult, GamePhase,
} from './types.js';
export { getPlayerPositions } from './types.js';
export type { BoardDefinition } from './board/BoardConfig.js';
