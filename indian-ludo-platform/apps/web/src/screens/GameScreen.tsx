// GameScreen — Viewport-fit layout. Everything visible at 100% zoom, no scroll.
// Layout:
//   [header — 44px]
//   [board  — fills remaining space, max-height constrained]
//   [roll area — 100px]
//   [player bar — 52px]

import React, { useEffect, useRef, useState } from 'react';
import { useGameStore } from '../store/gameStore.js';
import { Board } from '../components/Board/Board.js';
import { RollArea } from '../components/Roll/RollArea.js';
import { TurnBanner } from '../components/HUD/TurnBanner.js';
import { PlayerBar } from '../components/HUD/PlayerBar.js';
import { Toast } from '../components/Toast/Toast.js';
import { GameOverModal } from '../components/GameOver/GameOverModal.js';
import type { GameConfig } from '@ludo/game-engine';

interface Props {
  config:  GameConfig;
  onHome:  () => void;
}

export function GameScreen({ config, onHome }: Props) {
  const state      = useGameStore(s => s.state);
  const lastMove   = useGameStore(s => s.lastMove);
  const roll       = useGameStore(s => s.roll);
  const applyAIMove= useGameStore(s => s.applyAIMove);
  const resetGame  = useGameStore(s => s.resetGame);

  const [rolling, setRolling]       = useState(false);
  const [aiThinking, setAiThinking] = useState(false);
  const phaseRef   = useRef<string | null>(null);
  const playerRef  = useRef<number | null>(null);

  // AI auto-play
  useEffect(() => {
    if (!state) return;
    const same = phaseRef.current === state.phase && playerRef.current === state.currentPlayerId;
    phaseRef.current  = state.phase;
    playerRef.current = state.currentPlayerId;
    if (same) return;

    const player = state.players[state.currentPlayerId];
    const isAI   = player.name.startsWith('CPU');
    if (!isAI || state.phase === 'GAME_OVER') return;

    if (state.phase === 'ROLLING') {
      setAiThinking(true);
      const t = setTimeout(() => {
        roll();
        setRolling(true);
        setTimeout(() => setRolling(false), 600);
      }, 900 + Math.random() * 400);
      return () => clearTimeout(t);
    }
    if (state.phase === 'SELECTING') {
      const t = setTimeout(() => {
        setAiThinking(false);
        applyAIMove();
      }, 700 + Math.random() * 300);
      return () => clearTimeout(t);
    }
  }, [state?.phase, state?.currentPlayerId]);

  // Reset aiThinking on human turn
  useEffect(() => {
    if (!state) return;
    const player = state.players[state.currentPlayerId];
    if (!player.name.startsWith('CPU')) setAiThinking(false);
  }, [state?.currentPlayerId]);

  const handleRoll = () => {
    if (!state || state.phase !== 'ROLLING') return;
    const player = state.players[state.currentPlayerId];
    if (player.name.startsWith('CPU')) return;
    roll();
    setRolling(true);
  };

  const handleRolled = () => setRolling(false);

  if (!state) return null;

  const isHumanTurn = !state.players[state.currentPlayerId].name.startsWith('CPU');
  const canRoll     = isHumanTurn && state.phase === 'ROLLING' && state.phase !== 'GAME_OVER' as any;

  return (
    <>
      <Toast />
      <div style={{
        height:'100vh', display:'flex', flexDirection:'column',
        padding:'8px 10px', gap:6,
        background:'var(--bg)',
        overflow:'hidden',  /* no page scroll */
        position:'relative',
      }}>
        {/* Top: turn banner */}
        <TurnBanner
          state={state} aiThinking={aiThinking}
          onHome={onHome} onReset={resetGame}
        />

        {/* Middle: board — flex-grows to fill remaining height */}
        <div style={{
          flex:1, display:'flex', alignItems:'center',
          justifyContent:'center', minHeight:0,
          overflow:'hidden',
        }}>
          <Board boardSize={config.boardSize} playerCount={config.playerCount} />
        </div>

        {/* Bottom: roll area + player scores */}
        <RollArea
          diceType={config.diceType}
          onRoll={handleRoll}
          lastRoll={state.lastRoll}
          canRoll={canRoll}
          rolling={rolling}
          onRolled={handleRolled}
        />
        <PlayerBar state={state} />
      </div>

      <GameOverModal
        state={state}
        onRematch={resetGame}
        onHome={onHome}
      />
    </>
  );
}
