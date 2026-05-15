import React, { useState } from 'react';

interface Props {
  onStart: (playerCount: 2 | 3 | 4, vsAI: boolean) => void;
}

export function HomeScreen({ onStart }: Props) {
  const [players, setPlayers] = useState<2 | 3 | 4>(2);
  const [vsAI, setVsAI] = useState(true);

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.title}>Chowka Bara</h1>
        <p style={styles.subtitle}>Ashta Chamma · Indian Ludo · ಚೌಕಾ ಬಾರ</p>

        <div style={styles.section}>
          <label style={styles.label}>Players</label>
          <div style={styles.pills}>
            {([2, 3, 4] as const).map(n => (
              <button key={n} style={{ ...styles.pill, ...(players === n ? styles.pillActive : {}) }}
                onClick={() => setPlayers(n)}>{n} Players</button>
            ))}
          </div>
        </div>

        <div style={styles.section}>
          <label style={styles.label}>Mode</label>
          <div style={styles.pills}>
            <button style={{ ...styles.pill, ...(vsAI ? styles.pillActive : {}) }} onClick={() => setVsAI(true)}>
              vs Computer
            </button>
            <button style={{ ...styles.pill, ...(!vsAI ? styles.pillActive : {}) }} onClick={() => setVsAI(false)}>
              Local Multiplayer
            </button>
          </div>
        </div>

        <button style={styles.startBtn} onClick={() => onStart(players, vsAI)}>
          Start Game
        </button>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: { display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', padding: 20 },
  card: { background: 'var(--color-surface)', borderRadius: 'var(--radius-lg)', padding: '40px 48px', maxWidth: 480, width: '100%', boxShadow: '0 32px 80px rgba(0,0,0,0.6)', border: '1px solid var(--color-border)' },
  title: { fontFamily: 'var(--font-display)', fontSize: 36, margin: '0 0 8px', textAlign: 'center', background: 'linear-gradient(135deg, #c084fc, #e8d02f)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' },
  subtitle: { color: 'var(--color-muted)', textAlign: 'center', marginBottom: 40, fontSize: 13 },
  section: { marginBottom: 28 },
  label: { display: 'block', fontSize: 12, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--color-muted)', marginBottom: 12 },
  pills: { display: 'flex', gap: 8, flexWrap: 'wrap' as const },
  pill: { padding: '10px 20px', borderRadius: 999, border: '1px solid var(--color-border)', background: 'transparent', color: 'var(--color-muted)', cursor: 'pointer', fontSize: 14, fontFamily: 'var(--font-body)', transition: 'all .15s' },
  pillActive: { background: 'var(--color-accent)', color: '#0d0618', borderColor: 'var(--color-accent)', fontWeight: 600 },
  startBtn: { width: '100%', padding: '16px', borderRadius: 'var(--radius-md)', background: 'linear-gradient(135deg, #9333ea, #c084fc)', color: 'white', border: 'none', fontSize: 16, fontWeight: 700, cursor: 'pointer', marginTop: 12, fontFamily: 'var(--font-display)', letterSpacing: '0.03em' },
};
