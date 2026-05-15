import React from 'react';
import type { GameState } from '@ludo/game-engine';

const COLOR_HEX: Record<string,string> = {
  red:'#c0392b', blue:'#2471a3', green:'#1e8449', yellow:'#b7950b',
};

interface Props {
  state:      GameState;
  aiThinking: boolean;
  onHome:     () => void;
  onReset:    () => void;
}

export function TurnBanner({ state, aiThinking, onHome, onReset }: Props) {
  const p     = state.players[state.currentPlayerId];
  const color = COLOR_HEX[p.color] ?? '#888';

  let message = '';
  if (state.phase === 'GAME_OVER') {
    message = `${state.players[state.winner!].name} wins! 🏆`;
  } else if (aiThinking) {
    message = `${p.name} is thinking…`;
  } else if (state.phase === 'SELECTING') {
    message = `${p.name} — tap a pawn`;
  } else {
    message = `${p.name}'s turn`;
  }

  return (
    <div style={{
      display:'flex', alignItems:'center', gap:8,
      padding:'8px 12px',
      background:'var(--surface)',
      border:`1.5px solid ${color}66`,
      borderRadius:'var(--r-md)',
      boxShadow:`0 2px 8px ${color}22`,
      transition:'border-color .3s',
    }}>
      <button onClick={onHome} style={iconBtn}>← Home</button>

      <div style={{ flex:1, textAlign:'center' }}>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:6 }}>
          <div style={{ width:11, height:11, borderRadius:'50%', background:color, flexShrink:0 }}/>
          <span style={{ fontSize:14, fontWeight:700, color:'var(--text)', fontFamily:'var(--font-display)' }}>
            {message}
          </span>
          {state.consecutiveBonusRolls > 0 && state.phase !== 'GAME_OVER' && (
            <span style={{
              fontSize:10, background:`${color}22`, color,
              padding:'1px 6px', borderRadius:999, fontWeight:700,
            }}>{state.consecutiveBonusRolls}/3 🎲</span>
          )}
        </div>
      </div>

      <button onClick={onReset} style={iconBtn} title="Restart">↺</button>
    </div>
  );
}

const iconBtn: React.CSSProperties = {
  background:'transparent', border:'1px solid var(--border)',
  color:'var(--text-muted)', borderRadius:'var(--r-sm)',
  padding:'4px 8px', cursor:'pointer', fontSize:12,
  fontFamily:'var(--font-body)', flexShrink:0,
};
