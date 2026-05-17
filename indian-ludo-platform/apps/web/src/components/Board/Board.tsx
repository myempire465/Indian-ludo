// Traditional Chowka Bara board:
// - Parchment/cream cells
// - Dark brown grid lines
// - X cross-diagonal on every cell (like the real board photo)
// - Safe squares: subtle ✦ flower symbol
// - Center: no text, just golden tone
// - Pawns: solid colored circles with pawn count

import React, { useMemo, useCallback, useState, useEffect } from "react";
import { useGameStore } from "../../store/gameStore.js";
import {
  createBoard,
  coordKey,
  getCellAtPathIndex,
  getCoordinateForCell,
} from "@ludo/game-engine";

interface Props {
  boardSize: 5 | 7;
  playerCount: 2 | 3 | 4;
}

const COLOR_HEX: Record<string, string> = {
  red: "#c0392b",
  blue: "#2471a3",
  green: "#1e8449",
  yellow: "#b7950b",
};

// Pawn offset positions within a cell for 1, 2, 3, 4 occupants
const SLOTS = [
  [[0.5, 0.5]], // 1 pawn — center
  [
    [0.3, 0.5],
    [0.7, 0.5],
  ], // 2 pawns — side by side
  [
    [0.3, 0.33],
    [0.7, 0.33],
    [0.5, 0.7],
  ], // 3
  [
    [0.28, 0.28],
    [0.72, 0.28],
    [0.28, 0.72],
    [0.72, 0.72],
  ], // 4
];

export function Board({ boardSize }: Props) {
  const state = useGameStore((s) => s.state);
  const movablePawnIds = useGameStore((s) => s.movablePawnIds);
  const lastMove = useGameStore((s) => s.lastMove);
  const applyMove = useGameStore((s) => s.applyMove);

  const board = useMemo(() => createBoard(boardSize), [boardSize]);
  const n = boardSize;

  // Compute SVG layout — fit to ~min(vw, vh) minus chrome
  // We use a fixed viewBox and let CSS scale it
  const VB = 400;
  const PAD = 18;
  const GAP = 2;
  const CELL = (VB - PAD * 2 - GAP * (n - 1)) / n;

  const cellXY = (col: number, row: number) => ({
    x: PAD + col * (CELL + GAP),
    y: PAD + row * (CELL + GAP),
  });

  const DEBUG_COLORS: Record<number, string> = {
    0: "#c0392b",
    1: "#2471a3",
    2: "#1e8449",
    3: "#b7950b",
  };

  const DEBUG_LABEL_OFFSETS = [
    { dx: -10, dy: -10 },
    { dx: 10, dy: -10 },
    { dx: -10, dy: 10 },
    { dx: 10, dy: 10 },
  ];

  const [debugEnabled, setDebugEnabled] = useState(false);
  const [debugPosition, setDebugPosition] = useState<0 | 1 | 2 | 3>(0);
  const [debugStep, setDebugStep] = useState(0);

  const activeDebugPositions = useMemo<Array<0 | 1 | 2 | 3>>(() => {
    return state?.players.map((p) => p.position as 0 | 1 | 2 | 3) ?? [0];
  }, [state]);

  useEffect(() => {
    if (state && !activeDebugPositions.includes(debugPosition)) {
      setDebugPosition(activeDebugPositions[0]);
      setDebugStep(0);
    }
  }, [state, activeDebugPositions, debugPosition]);

  const getCellCenter = (cellId: number) => {
    const coord = getCoordinateForCell(cellId, board);
    const { x, y } = cellXY(coord.col, coord.row);
    return { x: x + CELL / 2, y: y + CELL / 2 };
  };

  const debugPlayers = state?.players.map(
    (p) => p.position as 0 | 1 | 2 | 3,
  ) ?? [0];
  const selectedTraversal = board.traversals[debugPosition];
  const debugStepMax = selectedTraversal.cellIds.length - 1;

  useEffect(() => {
    if (debugStep > debugStepMax) setDebugStep(debugStepMax);
  }, [debugStep, debugStepMax]);

  const debugPathSegments = useMemo(() => {
    return debugPlayers.flatMap((position) => {
      const traversal = board.traversals[position];
      return traversal.cellIds.slice(0, -1).map((cellId, idx) => ({
        position,
        from: getCellCenter(cellId),
        to: getCellCenter(traversal.cellIds[idx + 1]),
        color: DEBUG_COLORS[position],
        pathIndex: idx,
      }));
    });
  }, [board, debugPlayers]);

  const debugCellLabels = useMemo(() => {
    return debugPlayers.flatMap((position) => {
      const traversal = board.traversals[position];
      return traversal.cellIds.map((cellId, idx) => {
        const center = getCellCenter(cellId);
        const offset = DEBUG_LABEL_OFFSETS[position];
        return {
          cellId,
          playerPosition: position,
          pathIndex: idx,
          x: center.x + offset.dx,
          y: center.y + offset.dy,
          color: DEBUG_COLORS[position],
        };
      });
    });
  }, [board, debugPlayers]);

  const debugCellAnnotations = useMemo(() => {
    const annotations: Array<{ cellId: number; label: string; color: string }> =
      [];
    debugPlayers.forEach((position) => {
      const traversal = board.traversals[position];
      annotations.push({
        cellId: traversal.gateCell,
        label: "GATE",
        color: DEBUG_COLORS[position],
      });
      annotations.push({
        cellId: traversal.innerEntry,
        label: "INNER",
        color: DEBUG_COLORS[position],
      });
      annotations.push({
        cellId: traversal.goal,
        label: "GOAL",
        color: DEBUG_COLORS[position],
      });
      annotations.push({
        cellId: board.homes[position],
        label: "HOME",
        color: DEBUG_COLORS[position],
      });
    });
    return annotations;
  }, [board, debugPlayers]);

  const debugPawnCellId = selectedTraversal.cellIds[debugStep];
  const debugPawnCenter = getCellCenter(debugPawnCellId);

  const cellIdByCoord = useMemo(() => {
    const map = new Map<string, number>();
    Object.entries(board.cellCoordinates).forEach(([id, coord]) => {
      map.set(coordKey(coord), Number(id));
    });
    return map;
  }, [board]);

  // Occupancy map: coordKey → [{playerId, pawnIndex, pawnId, color}]
  const occupancy = useMemo(() => {
    const map = new Map<
      string,
      Array<{
        playerId: number;
        pawnIndex: number;
        pawnId: string;
        color: string;
      }>
    >();
    if (!state) return map;
    state.players.forEach((player) => {
      const playerPosition = player.position as 0 | 1 | 2 | 3;
      player.pawns.forEach((pawn, pi) => {
        if (pawn.finished) return;
        const cellId = getCellAtPathIndex(
          playerPosition,
          pawn.pathIndex,
          board,
        );
        const key = coordKey(getCoordinateForCell(cellId, board));
        if (!map.has(key)) map.set(key, []);
        map.get(key)!.push({
          playerId: player.id,
          pawnIndex: pi,
          pawnId: pawn.id,
          color: COLOR_HEX[player.color] ?? "#888",
        });
      });
    });
    return map;
  }, [state, board]);

  // Capture flash target
  const flashKey = useMemo(() => {
    if (!lastMove?.captured.length || !state) return null;
    for (const player of state.players) {
      const pawn = player.pawns.find((p) => p.id === lastMove.pawnId);
      if (!pawn) continue;
      const playerPosition = player.position as 0 | 1 | 2 | 3;
      const cellId = getCellAtPathIndex(
        playerPosition,
        lastMove.toIndex,
        board,
      );
      return coordKey(getCoordinateForCell(cellId, board));
    }
    return null;
  }, [lastMove, state, board]);

  const handlePawnClick = useCallback(
    (pawnId: string, playerId: number, pawnIndex: number) => {
      if (!state || state.phase !== "SELECTING") return;
      if (playerId !== state.currentPlayerId) return;
      if (!movablePawnIds.has(pawnId)) return;
      applyMove(pawnIndex);
    },
    [state, movablePawnIds, applyMove],
  );

  if (!state) return null;

  const debugSelectedPlayer = state.players.find(
    (p) => p.position === debugPosition,
  );
  const debugSelectedName = debugSelectedPlayer
    ? `${debugSelectedPlayer.name} (${debugSelectedPlayer.color})`
    : `Player ${debugPosition}`;

  const cells: React.ReactNode[] = [];
  const pawns: React.ReactNode[] = [];

  // ── Draw cells ─────────────────────────────────────────────
  for (let row = 0; row < n; row++) {
    for (let col = 0; col < n; col++) {
      const { x, y } = cellXY(col, row);
      const key = coordKey({ row, col });
      const cellId = cellIdByCoord.get(key);
      const isSafe = cellId !== undefined && board.safeCells.has(cellId);
      const isMane = row === Math.floor(n / 2) && col === Math.floor(n / 2);
      const isFlash = flashKey === key;

      // Cell fill
      let fill = "#fdf6e3";
      if (isMane) fill = "#d4a82a22";
      else if (isSafe) fill = "#e8d4a022";

      cells.push(
        <g key={`c-${row}-${col}`}>
          {/* Cell background */}
          <rect
            x={x}
            y={y}
            width={CELL}
            height={CELL}
            fill={fill}
            stroke="#8b6914"
            strokeWidth={1.2}
          />

          {/* X diagonal lines on every cell (matching reference board photo) */}
          <line
            x1={x}
            y1={y}
            x2={x + CELL}
            y2={y + CELL}
            stroke="#8b691422"
            strokeWidth={0.7}
          />
          <line
            x1={x + CELL}
            y1={y}
            x2={x}
            y2={y + CELL}
            stroke="#8b691422"
            strokeWidth={0.7}
          />

          {/* Safe cell flower */}
          {isSafe && !isMane && (
            <text
              x={x + CELL / 2}
              y={y + CELL / 2 + 5}
              textAnchor="middle"
              fontSize={CELL * 0.32}
              fill="#8b6914"
              opacity={0.4}
              style={{ pointerEvents: "none" }}
            >
              ✦
            </text>
          )}

          {/* Mane — golden star, no text */}
          {isMane && (
            <>
              <rect
                x={x + 2}
                y={y + 2}
                width={CELL - 4}
                height={CELL - 4}
                fill="none"
                stroke="#c4a050"
                strokeWidth={1.5}
                rx={3}
              />
              <text
                x={x + CELL / 2}
                y={y + CELL / 2 + 6}
                textAnchor="middle"
                fontSize={CELL * 0.42}
                fill="#c4a050"
                opacity={0.6}
                style={{ pointerEvents: "none" }}
              >
                ✦
              </text>
            </>
          )}

          {/* Capture flash */}
          {isFlash && (
            <rect
              x={x}
              y={y}
              width={CELL}
              height={CELL}
              fill="rgba(192,57,43,0.3)"
            >
              <animate
                attributeName="opacity"
                values="0.8;0;0.8"
                dur="0.5s"
                repeatCount="2"
              />
            </rect>
          )}
        </g>,
      );
    }
  }

  // ── Draw pawns ─────────────────────────────────────────────
  occupancy.forEach((ps, key) => {
    const [row, col] = key.split("-").map(Number);
    const { x, y } = cellXY(col, row);
    const count = Math.min(ps.length, 4);
    const slots = SLOTS[count - 1];

    ps.forEach((p, i) => {
      const slot = slots[Math.min(i, slots.length - 1)];
      const cx = x + slot[0] * CELL;
      const cy = y + slot[1] * CELL;
      const r = count === 1 ? CELL * 0.3 : CELL * 0.22;
      const isMovable =
        movablePawnIds.has(p.pawnId) && p.playerId === state.currentPlayerId;

      pawns.push(
        <g
          key={`pw-${p.pawnId}`}
          style={{ cursor: isMovable ? "pointer" : "default" }}
          onClick={() => handlePawnClick(p.pawnId, p.playerId, p.pawnIndex)}
        >
          {/* Pulse ring for movable */}
          {isMovable && (
            <circle
              cx={cx}
              cy={cy}
              r={r + 4}
              fill="none"
              stroke={p.color}
              strokeWidth={2}
              opacity={0.6}
            >
              <animate
                attributeName="r"
                values={`${r + 3};${r + 7};${r + 3}`}
                dur="1s"
                repeatCount="indefinite"
              />
              <animate
                attributeName="opacity"
                values="0.6;0.15;0.6"
                dur="1s"
                repeatCount="indefinite"
              />
            </circle>
          )}
          {/* Pawn shadow */}
          <circle cx={cx + 1} cy={cy + 2} r={r} fill="rgba(0,0,0,0.2)" />
          {/* Pawn body */}
          <circle
            cx={cx}
            cy={cy}
            r={r}
            fill={p.color}
            stroke={isMovable ? "#fff" : "rgba(0,0,0,0.35)"}
            strokeWidth={isMovable ? 2 : 1.2}
          />
          {/* Pawn highlight */}
          <circle
            cx={cx - r * 0.3}
            cy={cy - r * 0.3}
            r={r * 0.3}
            fill="rgba(255,255,255,0.35)"
          />
          {/* Stack count if >1 same player */}
          {count === 1 && (
            <text
              x={cx}
              y={cy + 4}
              textAnchor="middle"
              fontSize={r * 0.9}
              fill="white"
              fontWeight="800"
              fontFamily="Georgia,serif"
              style={{ pointerEvents: "none" }}
            >
              {String.fromCharCode(9679)}
            </text>
          )}
        </g>,
      );
    });
  });

  // ── Finished pawns in center ───────────────────────────────
  let mSlot = 0;
  state.players.forEach((player) => {
    player.pawns
      .filter((p) => p.finished)
      .forEach(() => {
        const mc = Math.floor(n / 2);
        const { x, y } = cellXY(mc, mc);
        const slot = SLOTS[3][mSlot % 4];
        mSlot++;
        pawns.push(
          <circle
            key={`fin-${player.id}-${mSlot}`}
            cx={x + slot[0] * CELL}
            cy={y + slot[1] * CELL}
            r={CELL * 0.18}
            fill={COLOR_HEX[player.color]}
            stroke="white"
            strokeWidth={1}
          />,
        );
      });
  });

  return (
    <div
      style={{
        width: "100%",
        maxWidth: "min(52vh, 100%)",
        margin: "0 auto",
        flexShrink: 0,
      }}
    >
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "0.75rem",
          marginBottom: "0.75rem",
          alignItems: "center",
        }}
      >
        <button
          type="button"
          onClick={() => setDebugEnabled((enabled) => !enabled)}
          style={{
            padding: "0.55rem 0.9rem",
            borderRadius: 8,
            border: "1px solid #8b6914",
            background: debugEnabled ? "#ffd59f" : "#f7f2e6",
            cursor: "pointer",
          }}
        >
          {debugEnabled ? "Hide" : "Show"} debug overlay
        </button>
        {debugEnabled && (
          <>
            <label
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.4rem",
                fontSize: 12,
                color: "#333",
              }}
            >
              Player
              <select
                value={debugPosition}
                onChange={(e) =>
                  setDebugPosition(Number(e.target.value) as 0 | 1 | 2 | 3)
                }
                style={{
                  padding: "0.4rem 0.5rem",
                  borderRadius: 6,
                  border: "1px solid #ccc",
                  background: "#fff",
                }}
              >
                {state.players.map((player) => (
                  <option
                    key={player.id}
                    value={player.position as 0 | 1 | 2 | 3}
                  >
                    {player.name} ({player.color})
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              onClick={() =>
                setDebugStep((prev) => (prev === 0 ? debugStepMax : prev - 1))
              }
              style={{
                padding: "0.45rem 0.8rem",
                borderRadius: 8,
                border: "1px solid #8b6914",
                background: "#efefef",
                cursor: "pointer",
              }}
            >
              Prev step
            </button>
            <button
              type="button"
              onClick={() =>
                setDebugStep((prev) => (prev === debugStepMax ? 0 : prev + 1))
              }
              style={{
                padding: "0.45rem 0.8rem",
                borderRadius: 8,
                border: "1px solid #8b6914",
                background: "#efefef",
                cursor: "pointer",
              }}
            >
              Next step
            </button>
            <span style={{ fontSize: 12, color: "#333" }}>
              {debugSelectedName} • step {debugStep} / {debugStepMax} • cell{" "}
              {debugPawnCellId}
            </span>
          </>
        )}
      </div>
      <svg
        viewBox={`0 0 ${VB} ${VB}`}
        style={{
          width: "100%",
          height: "auto",
          display: "block",
          borderRadius: 8,
          boxShadow: "0 4px 20px rgba(139,105,20,0.25)",
          border: "2px solid var(--border)",
        }}
        role="img"
        aria-label="Chowka Bara board"
      >
        <defs>
          <filter id="pshadow">
            <feDropShadow dx="0" dy="2" stdDeviation="2" floodOpacity="0.4" />
          </filter>
          {Object.entries(DEBUG_COLORS).map(([playerId, color]) => (
            <marker
              key={`marker-${playerId}`}
              id={`debug-arrow-${playerId}`}
              markerWidth="8"
              markerHeight="8"
              refX="7"
              refY="4"
              orient="auto"
              markerUnits="strokeWidth"
            >
              <path d="M0,0 L8,4 L0,8 Z" fill={color} />
            </marker>
          ))}
        </defs>
        {/* Board background */}
        <rect x={0} y={0} width={VB} height={VB} rx={8} fill="#fdf6e3" />
        {cells}
        {debugEnabled && (
          <g pointerEvents="none">
            {Object.entries(board.cellCoordinates).map(
              ([cellIdString, coord]) => {
                const cellId = Number(cellIdString);
                const { x, y } = cellXY(coord.col, coord.row);
                const isSafe = board.safeCells.has(cellId);
                return (
                  <g key={`debug-cell-${cellId}`}>
                    <text
                      x={x + 4}
                      y={y + 12}
                      fontSize={8}
                      fill="#4a4a4a"
                      opacity={0.85}
                    >
                      {cellId}
                    </text>
                    {isSafe && (
                      <text
                        x={x + 4}
                        y={y + 22}
                        fontSize={8}
                        fill="#1e8449"
                        opacity={0.85}
                      >
                        SAFE
                      </text>
                    )}
                  </g>
                );
              },
            )}

            {debugPathSegments.map((segment) => (
              <line
                key={`debug-seg-${segment.position}-${segment.pathIndex}`}
                x1={segment.from.x}
                y1={segment.from.y}
                x2={segment.to.x}
                y2={segment.to.y}
                stroke={segment.color}
                strokeWidth={1.2}
                opacity={0.7}
                markerEnd={`url(#debug-arrow-${segment.position})`}
              />
            ))}

            {debugCellLabels.map((label) => (
              <text
                key={`debug-label-${label.playerPosition}-${label.cellId}`}
                x={label.x}
                y={label.y}
                fontSize={7}
                fontWeight="700"
                fill={label.color}
                opacity={0.95}
                style={{ textShadow: "0 0 1px rgba(255,255,255,0.9)" }}
              >
                {label.pathIndex}
              </text>
            ))}

            {debugCellAnnotations.map((annotation, index) => {
              const coord = getCoordinateForCell(annotation.cellId, board);
              const { x, y } = cellXY(coord.col, coord.row);
              return (
                <g key={`debug-annot-${annotation.cellId}-${index}`}>
                  <rect
                    x={x + 4}
                    y={y + CELL - 24}
                    width={34}
                    height={14}
                    rx={3}
                    fill="rgba(255,255,255,0.8)"
                    stroke={annotation.color}
                    strokeWidth={0.8}
                  />
                  <text
                    x={x + 8}
                    y={y + CELL - 14}
                    fontSize={8}
                    fill={annotation.color}
                    fontWeight="700"
                  >
                    {annotation.label}
                  </text>
                </g>
              );
            })}

            <circle
              cx={debugPawnCenter.x}
              cy={debugPawnCenter.y}
              r={CELL * 0.18}
              fill="rgba(0,0,0,0.08)"
              stroke={DEBUG_COLORS[debugPosition]}
              strokeWidth={2}
            />
            <text
              x={debugPawnCenter.x}
              y={debugPawnCenter.y + 4}
              textAnchor="middle"
              fontSize={10}
              fill={DEBUG_COLORS[debugPosition]}
              fontWeight="800"
            >
              ▶
            </text>
          </g>
        )}
        {pawns}
      </svg>
    </div>
  );
}
