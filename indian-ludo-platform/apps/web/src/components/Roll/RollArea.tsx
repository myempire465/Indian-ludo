// RollArea — Hand-throw dice interaction.
// - Hand SVG illustration sits in a wooden bowl
// - Tap hand → throw animation → seeds/cowries tumble → result
// - Supports cowries (white oval with slit) and tamarind seeds (half-dark/half-light)

import React, { useState, useEffect } from 'react';
import type { DiceType, RollResult } from '@ludo/game-engine';

interface Props {
  diceType:   DiceType;
  onRoll:     () => void;
  lastRoll:   RollResult | null;
  canRoll:    boolean;
  rolling:    boolean;
  onRolled:   () => void;   // called after animation settles
}

function CowrieShell({ faceUp, delay, rolling }: { faceUp:boolean; delay:number; rolling:boolean }) {
  return (
    <div style={{
      display:'inline-block',
      animation: rolling
        ? `tumble 0.5s ease-in-out ${delay}s both`
        : `seedLand 0.35s ease-out ${delay}s both`,
    }}>
      <svg width="30" height="36" viewBox="0 0 30 36">
        <ellipse cx="15" cy="18" rx="12" ry="15"
          fill={faceUp ? '#f8f2e0' : '#7a5c3a'}
          stroke={faceUp ? '#c8a870' : '#4a2e10'} strokeWidth="1.5"/>
        {faceUp && <>
          {/* central slit */}
          <ellipse cx="15" cy="18" rx="5" ry="10"
            fill="none" stroke="#c8a870" strokeWidth="1"/>
          {/* teeth/ridges */}
          {[-4,-2,0,2,4].map(offset => (
            <line key={offset} x1={15+offset} y1={10} x2={15+offset} y2={26}
              stroke="#c8a870" strokeWidth="0.4" opacity="0.5"/>
          ))}
          <ellipse cx="10" cy="13" rx="3" ry="3.5"
            fill="rgba(255,255,255,0.4)"/>
        </>}
        {!faceUp && (
          <ellipse cx="10" cy="12" rx="3" ry="3.5"
            fill="rgba(255,255,255,0.1)"/>
        )}
      </svg>
    </div>
  );
}

function TamarindSeed({ faceUp, delay, rolling }: { faceUp:boolean; delay:number; rolling:boolean }) {
  return (
    <div style={{
      display:'inline-block',
      animation: rolling
        ? `tumble 0.5s ease-in-out ${delay}s both`
        : `seedLand 0.35s ease-out ${delay}s both`,
    }}>
      <svg width="28" height="34" viewBox="0 0 28 34">
        {/* Tamarind seed — half dark brown, half cream */}
        <defs>
          <clipPath id={`lc-${delay}`}>
            <rect x="0" y="0" width="28" height="17"/>
          </clipPath>
          <clipPath id={`dc-${delay}`}>
            <rect x="0" y="17" width="28" height="17"/>
          </clipPath>
        </defs>
        {/* Full shape */}
        <ellipse cx="14" cy="17" rx="11" ry="14"
          fill={faceUp ? '#f0e8d0' : '#3d2210'}
          stroke={faceUp ? '#b8963a' : '#1a0a05'} strokeWidth="1.5"/>
        {/* The other half */}
        {faceUp && (
          <ellipse cx="14" cy="17" rx="11" ry="14"
            fill="#3d2210" stroke="#1a0a05" strokeWidth="1.5"
            clipPath={`url(#dc-${delay})`}/>
        )}
        {!faceUp && (
          <ellipse cx="14" cy="17" rx="11" ry="14"
            fill="#f0e8d0" stroke="#b8963a" strokeWidth="1.5"
            clipPath={`url(#lc-${delay})`}/>
        )}
        {/* dividing line */}
        <line x1="3" y1="17" x2="25" y2="17"
          stroke={faceUp ? '#8b5a1a' : '#8b5a1a'} strokeWidth="1.2"/>
        {/* Highlight */}
        <ellipse cx="10" cy="10" rx="3" ry="4"
          fill="rgba(255,255,255,0.2)"/>
      </svg>
    </div>
  );
}

function HandSVG({ throwing }: { throwing: boolean }) {
  return (
    <svg width="64" height="64" viewBox="0 0 64 64"
      style={{ animation: throwing ? 'throwHand 0.55s ease-out' : 'none' }}>
      {/* Simple hand silhouette — Indian skin tone */}
      <g fill="#c8956c" stroke="#8b5a30" strokeWidth="1.2">
        {/* Palm */}
        <ellipse cx="32" cy="44" rx="16" ry="14"/>
        {/* Fingers */}
        <rect x="20" y="24" width="7" height="20" rx="3.5"/>
        <rect x="28" y="20" width="7" height="24" rx="3.5"/>
        <rect x="36" y="22" width="7" height="22" rx="3.5"/>
        <rect x="44" y="26" width="6" height="18" rx="3"/>
        {/* Thumb */}
        <ellipse cx="16" cy="40" rx="5" ry="8" transform="rotate(-20 16 40)"/>
      </g>
      {/* Wrist bracelet */}
      <rect x="18" y="54" width="28" height="5" rx="2.5"
        fill="#c4a050" stroke="#8b6914" strokeWidth="1"/>
      {/* Throwing motion lines */}
      {throwing && <>
        <line x1="50" y1="30" x2="58" y2="25" stroke="#8b6914" strokeWidth="1.5"
          strokeDasharray="2,2" opacity="0.6"/>
        <line x1="52" y1="35" x2="62" y2="32" stroke="#8b6914" strokeWidth="1.5"
          strokeDasharray="2,2" opacity="0.5"/>
      </>}
    </svg>
  );
}

export function RollArea({ diceType, onRoll, lastRoll, canRoll, rolling, onRolled }: Props) {
  const [phase, setPhase] = useState<'idle'|'throwing'|'tumbling'|'result'>('idle');
  const [displayRoll, setDisplayRoll] = useState<RollResult | null>(null);

  // Sync animation phases
  useEffect(() => {
    if (rolling && phase === 'idle') {
      setPhase('throwing');
      setTimeout(() => setPhase('tumbling'), 400);
      setTimeout(() => {
        setDisplayRoll(lastRoll);
        setPhase('result');
        onRolled();
      }, 900);
    }
  }, [rolling]);

  useEffect(() => {
    if (!rolling && lastRoll && phase === 'idle') {
      setDisplayRoll(lastRoll);
      setPhase('result');
    }
  }, [lastRoll, rolling]);

  // Reset to idle when new turn starts
  useEffect(() => {
    if (!lastRoll && phase === 'result') setPhase('idle');
  }, [lastRoll]);

  const handleTap = () => {
    if (!canRoll || rolling || phase === 'throwing' || phase === 'tumbling') return;
    setPhase('idle');
    setDisplayRoll(null);
    onRoll();
  };

  const facesUp = displayRoll?.facesUp ?? 0;
  const value   = displayRoll?.value;
  const Seed    = diceType === 'tamarind' ? TamarindSeed : CowrieShell;

  return (
    <div style={{
      background: 'var(--wood)',
      borderRadius: 'var(--r-lg)',
      padding: '14px 16px',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: 10,
      boxShadow: 'inset 0 2px 8px rgba(0,0,0,0.4), 0 4px 12px rgba(0,0,0,0.3)',
    }}>
      {/* Wooden bowl area */}
      <div style={{
        width: '100%', maxWidth: 320,
        background: 'var(--wood-light)',
        borderRadius: 999,
        padding: '10px 16px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        boxShadow: 'inset 0 3px 8px rgba(0,0,0,0.3)',
        cursor: canRoll ? 'pointer' : 'not-allowed',
        opacity: canRoll ? 1 : 0.6,
        transition: 'opacity .2s',
        minHeight: 60,
      }} onClick={handleTap}>

        {/* Hand */}
        <div style={{ flexShrink: 0 }}>
          <HandSVG throwing={phase === 'throwing'} />
        </div>

        {/* Seeds / label */}
        <div style={{ flex: 1, textAlign: 'center' }}>
          {phase === 'idle' && (
            <div>
              <div style={{ color:'#f5edd6', fontSize:14, fontWeight:700,
                fontFamily:'var(--font-display)', letterSpacing:'0.05em' }}>
                {diceType === 'cowries' ? 'Tap to Throw' : 'Tap to Roll'}
              </div>
              <div style={{ color:'rgba(245,237,214,0.6)', fontSize:11, marginTop:2 }}>
                {diceType === 'cowries' ? '🐚 Cowrie Shells' : '🌱 Tamarind Seeds'}
              </div>
            </div>
          )}
          {(phase === 'throwing' || phase === 'tumbling') && (
            <div style={{ color:'#f5edd6', fontSize:13, fontStyle:'italic' }}>
              Rolling…
            </div>
          )}
          {phase === 'result' && displayRoll && (
            <div style={{ display:'flex', gap:4, justifyContent:'center', flexWrap:'wrap' }}>
              {[0,1,2,3].map(i => (
                <Seed key={i} faceUp={i < facesUp} delay={i * 0.07}
                  rolling={phase === 'tumbling'} />
              ))}
            </div>
          )}
        </div>

        {/* Value badge */}
        {phase === 'result' && value !== undefined && (
          <div style={{
            minWidth: 44, height: 44, borderRadius: 10,
            background: (value===4||value===8) ? '#c4a050' : 'rgba(245,237,214,0.15)',
            border: '2px solid rgba(245,237,214,0.3)',
            display:'flex', flexDirection:'column',
            alignItems:'center', justifyContent:'center',
            flexShrink: 0,
          }}>
            <span style={{ fontSize:20, fontWeight:800, color:'#f5edd6',
              fontFamily:'var(--font-display)', lineHeight:1 }}>{value}</span>
            {(value===4||value===8) && (
              <span style={{ fontSize:8, color:'rgba(245,237,214,0.7)',
                letterSpacing:'0.1em' }}>BONUS</span>
            )}
          </div>
        )}
      </div>

      {/* Status label */}
      {!canRoll && (
        <div style={{ color:'rgba(245,237,214,0.55)', fontSize:12, fontStyle:'italic' }}>
          Select a pawn above ↑
        </div>
      )}
    </div>
  );
}
