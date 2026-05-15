// ShellDice — Animated 4-shell display.
// Each shell is an SVG oval that "flips" via CSS scaleY when the roll fires.
// Face-up = light/open (concave side showing), face-down = dark/closed.

import React, { useEffect, useRef, useState } from 'react';

interface Props {
  facesUp: number | null;   // 0..4 or null (not rolled yet)
  rolling: boolean;         // true while roll animation is playing
}

const SHELL_COLORS = {
  faceUp:   { body: '#f5e6c8', rim: '#c9a96e', shine: 'rgba(255,255,255,0.6)' },
  faceDown: { body: '#4a3520', rim: '#2a1a0a', shine: 'rgba(255,255,255,0.1)' },
};

function Shell({ isUp, delay }: { isUp: boolean; delay: number }) {
  const c = isUp ? SHELL_COLORS.faceUp : SHELL_COLORS.faceDown;
  return (
    <div style={{
      display: 'inline-block',
      animation: `shellFlip 0.45s ease-out ${delay}s both`,
    }}>
      <svg width="36" height="44" viewBox="0 0 36 44">
        {/* shell body */}
        <ellipse cx="18" cy="22" rx="15" ry="19" fill={c.body} stroke={c.rim} strokeWidth="1.5"/>
        {/* ridge lines for face-up */}
        {isUp && <>
          <ellipse cx="18" cy="22" rx="9"  ry="12" fill="none" stroke={c.rim} strokeWidth="0.8" opacity="0.5"/>
          <ellipse cx="18" cy="22" rx="4"  ry="6"  fill="none" stroke={c.rim} strokeWidth="0.6" opacity="0.4"/>
        </>}
        {/* shine */}
        <ellipse cx="13" cy="15" rx="4" ry="5" fill={c.shine} opacity="0.7"/>
      </svg>
    </div>
  );
}

export function ShellDice({ facesUp, rolling }: Props) {
  const [display, setDisplay] = useState<number | null>(facesUp);
  const [animKey, setAnimKey] = useState(0);

  useEffect(() => {
    if (rolling) {
      setAnimKey(k => k + 1);
      setDisplay(null);
    } else if (facesUp !== null) {
      // Small delay so "rolling" css finishes before settling
      const t = setTimeout(() => setDisplay(facesUp), 350);
      return () => clearTimeout(t);
    }
  }, [rolling, facesUp]);

  const moveValue = display === null ? null : display === 0 ? 8 : display;

  return (
    <div style={{ display:'flex', alignItems:'center', gap:10 }}>
      {/* CSS keyframe injected once */}
      <style>{`
        @keyframes shellFlip {
          0%   { transform: scaleY(0) rotate(-15deg); opacity:0.2; }
          60%  { transform: scaleY(1.15) rotate(5deg); opacity:1; }
          100% { transform: scaleY(1) rotate(0deg); opacity:1; }
        }
        @keyframes rollSpin {
          0%   { transform: rotate(0deg) scale(0.9); }
          50%  { transform: rotate(180deg) scale(1.1); }
          100% { transform: rotate(360deg) scale(1); }
        }
      `}</style>

      {/* 4 shells */}
      <div style={{ display:'flex', gap:6 }}>
        {[0, 1, 2, 3].map(i => {
          const isUp = display !== null ? i < display : false;
          if (rolling) {
            return (
              <div key={`${animKey}-${i}`} style={{
                animation: `rollSpin 0.4s ease-in-out ${i * 0.05}s both`,
                display: 'inline-block',
              }}>
                <svg width="36" height="44" viewBox="0 0 36 44">
                  <ellipse cx="18" cy="22" rx="15" ry="19"
                    fill="#6b4c2a" stroke="#3d2a10" strokeWidth="1.5"/>
                  <ellipse cx="13" cy="15" rx="4" ry="5" fill="rgba(255,255,255,0.15)" opacity="0.7"/>
                </svg>
              </div>
            );
          }
          return <Shell key={`${animKey}-${i}`} isUp={isUp} delay={i * 0.07} />;
        })}
      </div>

      {/* value badge */}
      {moveValue !== null && (
        <div style={{
          minWidth: 44, height: 44, borderRadius: 12,
          background: moveValue === 8 || moveValue === 4
            ? 'linear-gradient(135deg,#7e22ce,#a855f7)'
            : 'var(--color-surface-2)',
          border: '1px solid var(--color-border)',
          display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
          boxShadow: (moveValue === 8 || moveValue === 4)
            ? '0 0 16px rgba(168,85,247,0.5)' : 'none',
        }}>
          <span style={{ fontSize:18, fontWeight:800,
            fontFamily:'var(--font-display)', color:'white', lineHeight:1 }}>
            {moveValue}
          </span>
          {(moveValue === 4 || moveValue === 8) && (
            <span style={{ fontSize:8, color:'rgba(255,255,255,0.7)',
              letterSpacing:'0.05em', marginTop:1 }}>BONUS</span>
          )}
        </div>
      )}
    </div>
  );
}
