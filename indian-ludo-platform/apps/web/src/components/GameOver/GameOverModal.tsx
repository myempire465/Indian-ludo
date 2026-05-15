import React from 'react';
import type { GameState } from '@ludo/game-engine';

const COLOR_HEX: Record<string,string> = {
  red:'#c0392b', blue:'#2471a3', green:'#1e8449', yellow:'#b7950b',
};

interface Props {
  state:     GameState;
  onRematch: () => void;
  onHome:    () => void;
}

export function GameOverModal({ state, onRematch, onHome }: Props) {
  if (state.phase !== 'GAME_OVER' || state.winner === null) return null;
  const winner = state.players[state.winner];
  const color  = COLOR_HEX[winner.color] ?? '#888';

  return (
    <div style={{
      position:'fixed', inset:0,
      background:'rgba(44,24,16,0.75)',
      display:'flex', alignItems:'center', justifyContent:'center',
      zIndex:200, padding:16,
      backdropFilter:'blur(3px)',
      animation:'fadeIn .3s ease',
    }}>
      <div style={{
        background:'var(--surface)',
        border:'2px solid var(--border)',
        borderRadius:'var(--r-lg)',
        padding:'32px 28px',
        maxWidth:340, width:'100%',
        textAlign:'center',
        boxShadow:'0 32px 64px rgba(0,0,0,0.6)',
        animation:'slideUp .35s ease',
      }}>
        <div style={{ fontSize:36, marginBottom:12 }}>🏆</div>
        <div style={{
          width:50, height:50, borderRadius:'50%',
          background:color, margin:'0 auto 12px',
          boxShadow:`0 0 0 4px white, 0 0 0 6px ${color}`,
        }}/>
        <h2 style={{ fontFamily:'var(--font-display)', fontSize:24,
          color:'var(--wood)', marginBottom:4 }}>
          {winner.name}
        </h2>
        <p style={{ color:'var(--text-muted)', marginBottom:20, fontSize:14 }}>
          reached the Mane first!
        </p>

        <div style={{ display:'flex', gap:6, justifyContent:'center',
          flexWrap:'wrap', marginBottom:24 }}>
          {state.players.map(p => (
            <div key={p.id} style={{
              padding:'8px 12px', borderRadius:8,
              border:`2px solid ${COLOR_HEX[p.color] ?? '#888'}`,
              opacity: p.id === state.winner ? 1 : 0.5,
              minWidth:60, textAlign:'center',
            }}>
              <div style={{ fontSize:18, fontWeight:800,
                color:COLOR_HEX[p.color], fontFamily:'var(--font-display)' }}>
                {p.finished}/4
              </div>
              <div style={{ fontSize:11, color:'var(--text-muted)' }}>{p.name}</div>
            </div>
          ))}
        </div>

        <button onClick={onRematch} style={{
          width:'100%', padding:13,
          background:'var(--wood)', color:'#f5edd6',
          border:'none', borderRadius:'var(--r-md)',
          fontSize:15, fontWeight:700, cursor:'pointer',
          fontFamily:'var(--font-display)', marginBottom:8,
        }}>Play Again</button>
        <button onClick={onHome} style={{
          width:'100%', padding:11,
          background:'transparent',
          border:'1.5px solid var(--border)',
          color:'var(--text-muted)',
          borderRadius:'var(--r-md)',
          fontSize:13, cursor:'pointer',
        }}>Main Menu</button>
      </div>
    </div>
  );
}
