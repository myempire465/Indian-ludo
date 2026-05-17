export { GameEngine } from './engine/GameEngine.js';
export { ShellDice } from './dice/ShellDice.js';
export { createBoard, coordKey, getCoordinateForCell, getCellAtPathIndex } from './board/BoardConfig.js';
export { MovementEngine } from './pawn/MovementEngine.js';
export { RuleBasedAI } from './ai/RuleBasedAI.js';
export { DebugRenderer } from './board/DebugRenderer.js';
export { getTraversal, isAtGate, getGateIndex, canAccessInner } from './board/TraversalTables.js';
export { getCellCoord, getAllCellCoords, getSafeCells, getHomeCell } from './board/CoordinateMaps.js';
export type {
  Coord, Pawn, Player, PlayerId, PlayerColor, DiceType,
  RollResult, GameState, GameConfig, MoveResult, GamePhase,
} from './types.js';
export { getPlayerPositions } from './types.js';
export type { BoardDefinition } from './board/BoardConfig.js';
export type { PlayerTraversal } from './board/TraversalTables.js';
