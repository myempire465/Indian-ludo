import React, { useEffect } from 'react';
import { useGameStore } from '../../store/gameStore.js';

export function Toast() {
  const toast      = useGameStore(s => s.toast);
  const clearToast = useGameStore(s => s.clearToast);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(clearToast, 2400);
    return () => clearTimeout(t);
  }, [toast, clearToast]);

  if (!toast) return null;
  return (
    <div style={{
      position:'fixed', top:12, left:'50%',
      transform:'translateX(-50%)',
      background:'var(--wood)', color:'#f5edd6',
      padding:'9px 20px', borderRadius:999,
      fontSize:13, fontWeight:700,
      boxShadow:'0 4px 16px rgba(0,0,0,0.4)',
      zIndex:300, whiteSpace:'nowrap',
      animation:'slideUp .25s ease',
      fontFamily:'var(--font-body)',
    }}>{toast}</div>
  );
}
