import React, { useEffect, useRef } from 'react';
import { useGameStore } from '../../store/gameStore.js';
import { ShellDice } from '../Dice/ShellDice.js';
import { useSound } from '../../hooks/useSound.js';

const P_COLORS  = ['var(--color-p0)','var(--color-p1)','var(--color-p2)','var(--color-p3)'];
const P_EMOJIS  = ['🟠','🔵','🟢','🟡'];

interface Props { onHome: () => void; }

export function HUD({ onHome }: Props) {
  const state      = useGameStore(s => s.state);
  const lastMove   = useGameStore(s => s.lastMove);
  const aiThinking = useGameStore(s => s.aiThinking);
  const roll       = useGameStore(s => s.roll);
  const resetGame  = useGameStore(s => s.resetGame);
  const { play, toggleMute } = useSound();

  const [rolling, setRolling] = React.useState(false);
  const [muted, setMuted]     = React.useState(false);
  const prevPhase = useRef<string | null>(null);
  const prevMove  = useRef(lastMove);

  // Detect roll event → trigger animation + sound
  useEffect(() => {
    if (!state) return;
    const wasRolling  = prevPhase.current === 'ROLLING';
    const nowSelecting = state.phase === 'SELECTING';
    if (wasRolling && nowSelecting) {
      setRolling(true);
      play('roll');
      if (state.lastRoll?.bonusTurn) setTimeout(() => play('bonus'), 400);
      setTimeout(() => setRolling(false), 500);
    }
    prevPhase.current = state.phase;
  }, [state?.phase]);

  // Detect move → sound
  useEffect(() => {
    if (!lastMove || lastMove === prevMove.current) return;
    prevMove.current = lastMove;
    if (lastMove.captured.length > 0) play('capture');
    else if (lastMove.reachedMane)    play('mane');
    else                              play('move');
    if (lastMove.gameOver)            setTimeout(() => play('win'), 600);
  }, [lastMove]);

  if (!state) return null;

  const currentPlayer = state.players[state.currentPlayerId];
  const isHumanTurn   = !currentPlayer.name.startsWith('CPU');
  const canRoll       = isHumanTurn && state.phase === 'ROLLING' && state.phase !== 'GAME_OVER';

  const handleRoll = () => { if (canRoll) roll(); };
  const handleMute = () => { toggleMute(); setMuted(m => !m); };

  return (
    <div style={styles.hud}>
      {/* header */}
      <div style={styles.header}>
        <button style={styles.iconBtn} onClick={onHome}>← Home</button>
        <span style={styles.gameTitle}>Chowka Bara</span>
        <div style={{ display:'flex', gap:6 }}>
          <button style={styles.iconBtn} onClick={handleMute} title="Toggle sound">
            {muted ? '🔇' : '🔊'}
          </button>
          <button style={styles.iconBtn} onClick={resetGame} title="Reset">↺</button>
        </div>
      </div>

      {/* turn banner */}
      <div style={{
        ...styles.turnRow,
        borderColor: P_COLORS[state.currentPlayerId] + '66',
        boxShadow: `0 0 0 1px ${P_COLORS[state.currentPlayerId]}22`,
      }}>
        <span style={{ fontSize:20 }}>{P_EMOJIS[state.currentPlayerId]}</span>
        <span style={styles.turnText}>
          {state.phase === 'GAME_OVER'
            ? `🏆 ${state.players[state.winner!].name} wins!`
            : aiThinking
              ? `${currentPlayer.name} is thinking…`
              : state.phase === 'SELECTING'
                ? `${currentPlayer.name} — pick a pawn`
                : `${currentPlayer.name}'s turn`
          }
        </span>
        {state.lastRoll?.bonusTurn && state.phase === 'ROLLING' && state.winner === null && (
          <span style={styles.badge}>+Bonus!</span>
        )}
        {state.consecutiveBonusRolls > 0 && (
          <span style={{ ...styles.badge, background:'rgba(255,120,0,0.3)', color:'#ffb060' }}>
            {state.consecutiveBonusRolls}/3🎲
          </span>
        )}
      </div>

      {/* shell dice */}
      <div style={styles.diceRow}>
        <ShellDice facesUp={state.lastRoll?.facesUp ?? null} rolling={rolling} />
      </div>

      {/* roll button */}
      {state.phase !== 'GAME_OVER' && (
        <button
          style={{
            ...styles.rollBtn,
            opacity: !canRoll ? 0.42 : 1,
            cursor:  !canRoll ? 'not-allowed' : 'pointer',
            background: state.phase === 'SELECTING'
              ? 'var(--color-surface-2)'
              : 'linear-gradient(135deg,#7e22ce,#a855f7)',
          }}
          onClick={handleRoll}
          disabled={!canRoll}
        >
          {aiThinking
            ? '🤔 CPU thinking…'
            : state.phase === 'SELECTING'
              ? '👆 Click a highlighted pawn'
              : '🐚 Roll the Cowries'}
        </button>
      )}

      {/* player score row */}
      <div style={styles.scores}>
        {state.players.map(p => (
          <div key={p.id} style={{
            ...styles.scoreItem,
            borderColor: P_COLORS[p.id],
            opacity: p.id === state.currentPlayerId ? 1 : 0.5,
            transform: p.id === state.currentPlayerId ? 'scale(1.03)' : 'scale(1)',
            transition: 'all .2s',
          }}>
            <span style={{ fontSize:16 }}>{P_EMOJIS[p.id]}</span>
            <span style={styles.scoreName}>{p.name}</span>
            <span style={{ ...styles.scoreCount, color: P_COLORS[p.id] }}>{p.finished}/4</span>
          </div>
        ))}
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  hud:        { width:'100%', maxWidth:540, display:'flex', flexDirection:'column', gap:10 },
  header:     { display:'flex', alignItems:'center', justifyContent:'space-between' },
  gameTitle:  { fontFamily:'var(--font-display)', fontSize:18, color:'var(--color-accent)' },
  iconBtn:    { background:'transparent', border:'1px solid var(--color-border)', color:'var(--color-muted)', borderRadius:8, padding:'6px 10px', cursor:'pointer', fontSize:13, fontFamily:'var(--font-body)' },
  turnRow:    { display:'flex', alignItems:'center', gap:10, padding:'11px 14px', background:'var(--color-surface)', borderRadius:12, border:'1px solid', transition:'border-color .3s' },
  turnText:   { fontWeight:600, fontSize:14, flex:1, color:'var(--color-text)' },
  badge:      { background:'rgba(168,85,247,0.25)', color:'var(--color-accent)', borderRadius:999, padding:'2px 10px', fontSize:12, fontWeight:700, flexShrink:0 },
  diceRow:    { padding:'12px 14px', background:'var(--color-surface)', borderRadius:12, border:'1px solid var(--color-border)' },
  rollBtn:    { width:'100%', padding:'13px', borderRadius:12, color:'white', border:'none', fontSize:14, fontWeight:700, cursor:'pointer', fontFamily:'var(--font-display)', letterSpacing:'0.02em', transition:'opacity .2s, background .3s' },
  scores:     { display:'flex', gap:8, flexWrap:'wrap' as const },
  scoreItem:  { flex:1, minWidth:80, display:'flex', alignItems:'center', gap:6, padding:'8px 10px', background:'var(--color-surface)', borderRadius:10, border:'2px solid' },
  scoreName:  { fontSize:12, flex:1, fontWeight:500, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' as const },
  scoreCount: { fontSize:14, fontWeight:800, fontFamily:'var(--font-display)' },
};
