// Traditional Chowka Bara board:
// - Parchment/cream cells
// - Dark brown grid lines
// - X cross-diagonal on every cell (like the real board photo)
// - Safe squares: subtle ✦ flower symbol
// - Center: no text, just golden tone
// - Pawns: solid colored circles with pawn count

import React, { useMemo, useCallback } from 'react';
import { useGameStore } from '../../store/gameStore.js';
import { createBoard, coordKey } from '@ludo/game-engine';

interface Props { boardSize: 5 | 7; playerCount: 2 | 3 | 4; }

const COLOR_HEX: Record<string,string> = {
  red:'#c0392b', blue:'#2471a3', green:'#1e8449', yellow:'#b7950b',
};

// Pawn offset positions within a cell for 1, 2, 3, 4 occupants
const SLOTS = [
  [[0.5, 0.5]],                              // 1 pawn — center
  [[0.3, 0.5],[0.7, 0.5]],                   // 2 pawns — side by side
  [[0.3, 0.33],[0.7, 0.33],[0.5, 0.70]],    // 3
  [[0.28,0.28],[0.72,0.28],[0.28,0.72],[0.72,0.72]], // 4
];

export function Board({ boardSize, playerCount }: Props) {
  const state          = useGameStore(s => s.state);
  const movablePawnIds = useGameStore(s => s.movablePawnIds);
  const lastMove       = useGameStore(s => s.lastMove);
  const applyMove      = useGameStore(s => s.applyMove);

  const board = useMemo(() => createBoard(boardSize), [boardSize]);
  const n = boardSize;

  // Compute SVG layout — fit to ~min(vw, vh) minus chrome
  // We use a fixed viewBox and let CSS scale it
  const VB       = 400;
  const PAD      = 18;
  const GAP      = 2;
  const CELL     = (VB - PAD * 2 - GAP * (n - 1)) / n;

  const cellXY = (col: number, row: number) => ({
    x: PAD + col * (CELL + GAP),
    y: PAD + row * (CELL + GAP),
  });

  // Occupancy map: coordKey → [{playerId, pawnIndex, pawnId, color}]
  const occupancy = useMemo(() => {
    const map = new Map<string, Array<{playerId:number;pawnIndex:number;pawnId:string;color:string}>>();
    if (!state) return map;
    state.players.forEach(player => {
      const path = state._playerPaths![player.id];
      player.pawns.forEach((pawn, pi) => {
        if (pawn.finished) return;
        const key = coordKey(path[pawn.pathIndex]);
        if (!map.has(key)) map.set(key, []);
        map.get(key)!.push({
          playerId: player.id, pawnIndex: pi, pawnId: pawn.id,
          color: COLOR_HEX[player.color] ?? '#888',
        });
      });
    });
    return map;
  }, [state]);

  // Capture flash target
  const flashKey = useMemo(() => {
    if (!lastMove?.captured.length || !state) return null;
    const player = state.players[state.currentPlayerId];
    const path   = state._playerPaths![player.id];
    return coordKey(path[lastMove.toIndex]);
  }, [lastMove, state]);

  const handlePawnClick = useCallback((pawnId: string, playerId: number, pawnIndex: number) => {
    if (!state || state.phase !== 'SELECTING') return;
    if (playerId !== state.currentPlayerId) return;
    if (!movablePawnIds.has(pawnId)) return;
    applyMove(pawnIndex);
  }, [state, movablePawnIds, applyMove]);

  if (!state) return null;

  const cells:  React.ReactNode[] = [];
  const pawns:  React.ReactNode[] = [];

  // ── Draw cells ─────────────────────────────────────────────
  for (let row = 0; row < n; row++) {
    for (let col = 0; col < n; col++) {
      const { x, y } = cellXY(col, row);
      const key     = coordKey({ row, col });
      const isSafe  = board.safeCells.has(key);
      const isMane  = row === Math.floor(n/2) && col === Math.floor(n/2);
      const isFlash = flashKey === key;

      // Cell fill
      let fill = '#fdf6e3';
      if (isMane)       fill = '#d4a82a22';
      else if (isSafe)  fill = '#e8d4a022';

      cells.push(
        <g key={`c-${row}-${col}`}>
          {/* Cell background */}
          <rect x={x} y={y} width={CELL} height={CELL}
            fill={fill} stroke="#8b6914" strokeWidth={1.2} />

          {/* X diagonal lines on every cell (matching reference board photo) */}
          <line x1={x} y1={y} x2={x+CELL} y2={y+CELL}
            stroke="#8b691422" strokeWidth={0.7}/>
          <line x1={x+CELL} y1={y} x2={x} y2={y+CELL}
            stroke="#8b691422" strokeWidth={0.7}/>

          {/* Safe cell flower */}
          {isSafe && !isMane && (
            <text x={x+CELL/2} y={y+CELL/2+5} textAnchor="middle"
              fontSize={CELL * 0.32} fill="#8b6914" opacity={0.4}
              style={{pointerEvents:'none'}}>✦</text>
          )}

          {/* Mane — golden star, no text */}
          {isMane && (
            <>
              <rect x={x+2} y={y+2} width={CELL-4} height={CELL-4}
                fill="none" stroke="#c4a050" strokeWidth={1.5} rx={3}/>
              <text x={x+CELL/2} y={y+CELL/2+6} textAnchor="middle"
                fontSize={CELL * 0.42} fill="#c4a050" opacity={0.6}
                style={{pointerEvents:'none'}}>✦</text>
            </>
          )}

          {/* Capture flash */}
          {isFlash && (
            <rect x={x} y={y} width={CELL} height={CELL} fill="rgba(192,57,43,0.3)">
              <animate attributeName="opacity" values="0.8;0;0.8" dur="0.5s" repeatCount="2"/>
            </rect>
          )}
        </g>
      );
    }
  }

  // ── Draw pawns ─────────────────────────────────────────────
  occupancy.forEach((ps, key) => {
    const [row, col] = key.split('-').map(Number);
    const { x, y }  = cellXY(col, row);
    const count      = Math.min(ps.length, 4);
    const slots      = SLOTS[count - 1];

    ps.forEach((p, i) => {
      const slot      = slots[Math.min(i, slots.length - 1)];
      const cx        = x + slot[0] * CELL;
      const cy        = y + slot[1] * CELL;
      const r         = count === 1 ? CELL * 0.3 : CELL * 0.22;
      const isMovable = movablePawnIds.has(p.pawnId) && p.playerId === state.currentPlayerId;

      pawns.push(
        <g key={`pw-${p.pawnId}`}
          style={{ cursor: isMovable ? 'pointer' : 'default' }}
          onClick={() => handlePawnClick(p.pawnId, p.playerId, p.pawnIndex)}
        >
          {/* Pulse ring for movable */}
          {isMovable && (
            <circle cx={cx} cy={cy} r={r + 4} fill="none"
              stroke={p.color} strokeWidth={2} opacity={0.6}>
              <animate attributeName="r" values={`${r+3};${r+7};${r+3}`} dur="1s" repeatCount="indefinite"/>
              <animate attributeName="opacity" values="0.6;0.15;0.6" dur="1s" repeatCount="indefinite"/>
            </circle>
          )}
          {/* Pawn shadow */}
          <circle cx={cx+1} cy={cy+2} r={r} fill="rgba(0,0,0,0.2)"/>
          {/* Pawn body */}
          <circle cx={cx} cy={cy} r={r} fill={p.color}
            stroke={isMovable ? '#fff' : 'rgba(0,0,0,0.35)'}
            strokeWidth={isMovable ? 2 : 1.2}/>
          {/* Pawn highlight */}
          <circle cx={cx - r*0.3} cy={cy - r*0.3} r={r*0.3}
            fill="rgba(255,255,255,0.35)"/>
          {/* Stack count if >1 same player */}
          {count === 1 && (
            <text x={cx} y={cy+4} textAnchor="middle" fontSize={r*0.9}
              fill="white" fontWeight="800" fontFamily="Georgia,serif"
              style={{pointerEvents:'none'}}>
              {String.fromCharCode(9679)}
            </text>
          )}
        </g>
      );
    });
  });

  // ── Finished pawns in center ───────────────────────────────
  let mSlot = 0;
  state.players.forEach(player => {
    player.pawns.filter(p => p.finished).forEach(() => {
      const mc = Math.floor(n/2);
      const { x, y } = cellXY(mc, mc);
      const slot = SLOTS[3][mSlot % 4];
      mSlot++;
      pawns.push(
        <circle key={`fin-${player.id}-${mSlot}`}
          cx={x+slot[0]*CELL} cy={y+slot[1]*CELL}
          r={CELL*0.18} fill={COLOR_HEX[player.color]}
          stroke="white" strokeWidth={1}/>
      );
    });
  });

  return (
    <div style={{
      width:'100%', maxWidth:'min(52vh, 100%)',
      margin:'0 auto', flexShrink:0,
    }}>
      <svg viewBox={`0 0 ${VB} ${VB}`}
        style={{ width:'100%', height:'auto', display:'block',
          borderRadius:8, boxShadow:'0 4px 20px rgba(139,105,20,0.25)',
          border:'2px solid var(--border)',
        }}
        role="img" aria-label="Chowka Bara board">
        <defs>
          <filter id="pshadow">
            <feDropShadow dx="0" dy="2" stdDeviation="2" floodOpacity="0.4"/>
          </filter>
        </defs>
        {/* Board background */}
        <rect x={0} y={0} width={VB} height={VB} rx={8} fill="#fdf6e3"/>
        {cells}
        {pawns}
      </svg>
    </div>
  );
}
