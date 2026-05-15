import React from 'react';
import type { GameState } from '@ludo/game-engine';

const COLOR_HEX: Record<string,string> = {
  red:'#c0392b', blue:'#2471a3', green:'#1e8449', yellow:'#b7950b',
};

interface Props { state: GameState; }

export function PlayerBar({ state }: Props) {
  return (
    <div style={{
      display:'flex', gap:6, width:'100%',
    }}>
      {state.players.map(p => {
        const isActive = p.id === state.currentPlayerId;
        const color = COLOR_HEX[p.color] ?? '#888';
        return (
          <div key={p.id} style={{
            flex:1, display:'flex', flexDirection:'column',
            alignItems:'center', gap:3,
            padding:'6px 4px',
            background: isActive ? 'var(--surface)' : 'var(--bg-warm)',
            border:`2px solid ${isActive ? color : 'var(--border)'}`,
            borderRadius:'var(--r-md)',
            transition:'all .2s',
            boxShadow: isActive ? `0 2px 8px ${color}44` : 'none',
          }}>
            {/* Color dot */}
            <div style={{
              width:14, height:14, borderRadius:'50%',
              background: color,
              boxShadow: isActive ? `0 0 0 2px white, 0 0 0 3px ${color}` : 'none',
              transition:'box-shadow .2s',
            }}/>
            <span style={{
              fontSize:10, fontWeight: isActive ? 700 : 500,
              color: isActive ? 'var(--text)' : 'var(--text-muted)',
              maxWidth:52, overflow:'hidden',
              textOverflow:'ellipsis', whiteSpace:'nowrap', textAlign:'center',
            }}>{p.name}</span>
            {/* Pawn pips */}
            <div style={{ display:'flex', gap:2 }}>
              {Array.from({length:4}, (_,i) => (
                <div key={i} style={{
                  width:7, height:7, borderRadius:'50%',
                  background: i < p.finished ? color : 'var(--surface-dark)',
                  border:`1px solid ${color}55`,
                  transition:'background .3s',
                }}/>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
